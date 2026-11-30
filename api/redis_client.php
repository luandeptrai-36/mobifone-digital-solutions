<?php
declare(strict_types=1);

/**
 * Client Redis tối giản tự viết theo giao thức RESP
 * (REdis Serialization Protocol) qua socket TCP — KHÔNG cần extension
 * php-redis (extension không có sẵn trên XAMPP Windows, cũng không cần
 * cài thêm trên EC2 / Docker: chỉ cần một Redis server đang chạy).
 *
 * Dùng trong nội bộ hệ thống để lưu:
 *   - hash OTP (quên mật khẩu, xác nhận đăng nhập Google 2 bước)
 *   - các bộ đếm giới hạn tốc độ (rate limit): gửi OTP, nhập sai OTP,
 *     đăng nhập sai, gửi form tư vấn
 *
 * Bảo mật: Redis chỉ nghe trên 127.0.0.1 (EC2) hoặc mạng nội bộ của
 * Docker compose — không mở cổng 6379 ra Internet.
 *
 * Hỗ trợ đúng các lệnh hệ thống cần: PING, GET, SET ... EX, DEL, TTL,
 * INCR, EXPIRE. Mọi lỗi kết nối / giao thức ném RedisUnavailableException
 * để nơi gọi xử lý thống nhất (fail-closed: trả 500, không âm thầm bỏ qua
 * giới hạn).
 */

// Cấu hình đọc từ biến môi trường nếu có (Docker compose đặt REDIS_HOST=redis),
// không thì mặc định 127.0.0.1:6379 (EC2 / XAMPP chạy Redis cùng máy).
// Dùng if(!defined) giống SMTP_* trong api/auth.php: bản config.php riêng
// của server không có các hằng này cũng không bị lỗi.
if (!defined('REDIS_HOST')) {
    define('REDIS_HOST', getenv('REDIS_HOST') ?: '127.0.0.1');
}
if (!defined('REDIS_PORT')) {
    define('REDIS_PORT', (int) (getenv('REDIS_PORT') ?: '6379'));
}

final class RedisUnavailableException extends RuntimeException
{
}

final class MobifoneRedis
{
    /** @var resource|null */
    private $sock;

    private static ?MobifoneRedis $shared = null;

    /** @throws RedisUnavailableException khi không nối được */
    public function __construct(string $host, int $port, float $timeoutSec = 1.5)
    {
        $errno  = 0;
        $errstr = '';
        $sock   = @fsockopen($host, $port, $errno, $errstr, $timeoutSec);
        if ($sock === false) {
            throw new RedisUnavailableException(
                "Không kết nối được Redis tại {$host}:{$port}"
            );
        }
        stream_set_timeout($sock, 2);
        $this->sock = $sock;
    }

    public function __destruct()
    {
        if ($this->sock !== null && is_resource($this->sock)) {
            fclose($this->sock);
            $this->sock = null;
        }
    }

    /** Kết nối dùng chung cho cả request (tránh mở nhiều socket). */
    public static function shared(): self
    {
        if (self::$shared === null) {
            self::$shared = new self(REDIS_HOST, REDIS_PORT);
        }
        return self::$shared;
    }

    /**
     * Gửi 1 lệnh dạng mảng tham số (RESP array) và đọc phản hồi.
     *
     * @param string[] $args
     * @return string|int|null  string (bulk/simple), int (integer), null (key không tồn tại)
     * @throws RedisUnavailableException
     */
    private function cmd(array $args)
    {
        $payload = '*' . count($args) . "\r\n";
        foreach ($args as $arg) {
            $payload .= '$' . strlen($arg) . "\r\n" . $arg . "\r\n";
        }
        if (@fwrite($this->sock, $payload) === false) {
            throw new RedisUnavailableException('Redis: ghi socket thất bại');
        }
        return $this->readReply();
    }

    /** @throws RedisUnavailableException */
    private function readReply()
    {
        $line = @fgets($this->sock);
        if ($line === false || strlen($line) < 3) {
            throw new RedisUnavailableException('Redis: đọc socket thất bại');
        }
        $type = $line[0];
        $data = substr($line, 1, -2); // bỏ hậu tố \r\n
        switch ($type) {
            case '+':               // simple string, ví dụ "+OK"
                return $data;
            case '-':               // lỗi do server Redis trả về
                throw new RedisUnavailableException('Redis lỗi lệnh: ' . $data);
            case ':':               // integer, ví dụ ":42"
                return (int) $data;
            case '$':               // bulk string, ví dụ "$5\r\nhello\r\n"
                $len = (int) $data;
                if ($len === -1) {
                    return null;    // GET key không tồn tại
                }
                $body = '';
                $left = $len + 2;   // kể cả \r\n ở cuối
                while ($left > 0) {
                    $chunk = @fread($this->sock, $left);
                    if ($chunk === false || $chunk === '') {
                        throw new RedisUnavailableException('Redis: đọc dữ liệu thất bại');
                    }
                    $body .= $chunk;
                    $left -= strlen($chunk);
                }
                return substr($body, 0, $len); // bỏ \r\n cuối
        }
        throw new RedisUnavailableException('Redis: loại phản hồi lạ "' . $type . '"');
    }

    // -----------------------------------------------------------------
    // Các lệnh hệ thống dùng (chỉ đủ dùng — không phải client đầy đủ)
    // -----------------------------------------------------------------

    /** @throws RedisUnavailableException */
    public function ping(): void
    {
        $this->cmd(['PING']);
    }

    /** Giá trị của key; null nếu key không tồn tại. */
    public function get(string $key): ?string
    {
        $reply = $this->cmd(['GET', $key]);
        return $reply === null ? null : (string) $reply;
    }

    /** Ghi key = value kèm thời gian sống $ttlSec giây (SET ... EX). */
    public function setEx(string $key, int $ttlSec, string $value): void
    {
        $this->cmd(['SET', $key, $value, 'EX', (string) $ttlSec]);
    }

    /** Xóa key (không lỗi nếu key không tồn tại). */
    public function del(string $key): void
    {
        $this->cmd(['DEL', $key]);
    }

    /** Số giây còn lại của key: -2 = không tồn tại, -1 = không có TTL. */
    public function ttl(string $key): int
    {
        return (int) $this->cmd(['TTL', $key]);
    }

    /** Tăng bộ đếm +1, trả về giá trị sau khi tăng. */
    public function incr(string $key): int
    {
        return (int) $this->cmd(['INCR', $key]);
    }

    /** Đặt lại thời gian sống cho key đang tồn tại. */
    public function expire(string $key, int $ttlSec): void
    {
        $this->cmd(['EXPIRE', $key, (string) $ttlSec]);
    }
}

/** Redis dùng chung cho request hiện tại. @throws RedisUnavailableException */
function mbfRedis(): MobifoneRedis
{
    return MobifoneRedis::shared();
}
