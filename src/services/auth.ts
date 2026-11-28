export type UserRole = 'admin' | 'customer';

export interface AuthUser {
  email: string;
  role: UserRole;
  name: string;
  companyName?: string;
  phone?: string;
  taxId?: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  name?: string;
  companyName?: string;
  phone?: string;
  taxId?: string;
}

export class UnauthorizedError extends Error {
  status: number = 401;
  constructor(message = 'Phiên đăng nhập đã hết hạn (401). Vui lòng đăng nhập lại.') {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

/**
 * Normalizes an email address before checking or saving:
 * trims leading/trailing whitespace and converts to lowercase so
 * "Ten@Gmail.com" and "ten@gmail.com" are treated as the same account.
 */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Validates standard email syntax while accepting any valid domain
 * (Gmail, Outlook, corporate domains, etc.).
 */
export function isValidEmailFormat(email: string): boolean {
  const normalized = normalizeEmail(email);
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized);
}

/**
 * Backend authentication endpoint (PHP + MySQL — see `api/auth.php`).
 *
 * Email & password are verified SERVER-SIDE against the bcrypt hashes in the
 * `users` table, so no credentials ever ship inside the client bundle.
 * The server maintains the session via an HttpOnly cookie; this module only
 * keeps an in-memory copy of the current user (never stored in
 * localStorage/sessionStorage for security).
 */
const AUTH_ENDPOINT = '/api/auth.php';

/**
 * Google OAuth 2.0 Client ID (Google Identity Services).
 * Tạo trong Google Cloud Console -> APIs & Services -> Credentials.
 * PHẢI trùng với Client ID trong api/auth.php (backend xác minh ID token với Google).
 * Để trống ('') => nút "Đăng nhập bằng Google" tự ẩn.
 */
export const GOOGLE_CLIENT_ID = '208632836775-r5od7u2n9jvnmgkb31gbd4s3l9tv0vnv.apps.googleusercontent.com';

interface AuthApiResponse {
  ok: boolean;
  user?: {
    email: string;
    role: string;
    name: string;
    companyName?: string;
    phone?: string;
    taxId?: string;
  };
  message?: string;
  error?: string;
  /** google_login bước 1: server yêu cầu nhập OTP gửi về email */
  requireOtp?: boolean;
  email?: string;
}

interface AuthApiResult {
  status: number;
  body: AuthApiResponse | null;
}

const SERVER_UNREACHABLE =
  'Không kết nối được máy chủ đăng nhập. Vui lòng kiểm tra kết nối và thử lại.';

/**
 * POSTs a JSON payload `{ action, ...payload }` to the auth endpoint.
 * Returns status 0 when the server cannot be reached (caller decides how to
 * surface that); never throws for HTTP-level errors.
 */
async function authRequest(
  action: string,
  payload: Record<string, unknown> = {}
): Promise<AuthApiResult> {
  let response: Response;
  try {
    response = await fetch(AUTH_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ action, ...payload }),
    });
  } catch {
    return { status: 0, body: null };
  }

  let body: AuthApiResponse | null = null;
  try {
    body = (await response.json()) as AuthApiResponse;
  } catch {
    body = null;
  }
  return { status: response.status, body };
}

/** In-memory cache of the server-side session user. */
let sessionUser: AuthUser | null = null;

/**
 * Kết quả bước 1 đăng nhập Google: server gửi OTP về email (chưa tạo session)
 * hoặc (dự phòng) trả luôn user nếu bước OTP bị tắt ở backend.
 */
export type GoogleLoginStep1 =
  | { requiresOtp: true; email: string }
  | { requiresOtp: false; user: AuthUser };

function toAuthUser(serverUser: NonNullable<AuthApiResponse['user']>): AuthUser {
  return {
    email: normalizeEmail(serverUser.email),
    role: serverUser.role === 'admin' ? 'admin' : 'customer',
    name: serverUser.name,
    companyName: serverUser.companyName,
    phone: serverUser.phone,
    taxId: serverUser.taxId,
  };
}

type UnauthorizedListener = (reason?: string) => void;
const unauthorizedListeners = new Set<UnauthorizedListener>();

export const authService = {
  /**
   * Checks current authenticated user session on page load
   * (validated against the server session cookie).
   */
  async me(): Promise<AuthUser | null> {
    const { status, body } = await authRequest('me');
    if (status === 200 && body?.ok && body.user) {
      sessionUser = toAuthUser(body.user);
      return { ...sessionUser };
    }
    sessionUser = null;
    return null;
  },

  /**
   * Authenticates with email and password (verified server-side).
   * Always throws the unified generic error "Sai email hoặc mật khẩu" on failure.
   */
  async login(email: string, password: string): Promise<AuthUser> {
    const { status, body } = await authRequest('login', {
      email: normalizeEmail(email),
      password,
    });
    if (status === 200 && body?.ok && body.user) {
      sessionUser = toAuthUser(body.user);
      return { ...sessionUser };
    }
    if (status === 0) {
      throw new Error(SERVER_UNREACHABLE);
    }
    throw new Error(body?.error || 'Sai email hoặc mật khẩu');
  },

  /**
   * Logs in with a Google ID token (from the "Sign in with Google" button) —
   * step 1 of 2. The ID token is verified SERVER-SIDE against Google
   * (api/auth.php: action `google_login`); new Google users are auto-registered
   * as customers. The server then emails an OTP: session is NOT yet created
   * — call `verifyGoogleOtp` to finish.
   */
  async loginWithGoogle(credential: string): Promise<GoogleLoginStep1> {
    const { status, body } = await authRequest('google_login', { credential });
    if (status === 200 && body?.ok) {
      if (body.requireOtp) {
        return { requiresOtp: true, email: body.email || '' };
      }
      if (body.user) {
        sessionUser = toAuthUser(body.user);
        return { requiresOtp: false, user: { ...sessionUser } };
      }
    }
    if (status === 0) {
      throw new Error(SERVER_UNREACHABLE);
    }
    throw new Error(
      body?.error || 'Đăng nhập bằng Google không thành công. Vui lòng thử lại.'
    );
  },

  /**
   * Google login — step 2 of 2: confirm the OTP that was emailed.
   * On success the server creates the session cookie and returns the user.
   */
  async verifyGoogleOtp(email: string, otp: string): Promise<AuthUser> {
    const { status, body } = await authRequest('google_verify_otp', {
      email: normalizeEmail(email),
      otp,
    });
    if (status === 200 && body?.ok && body.user) {
      sessionUser = toAuthUser(body.user);
      return { ...sessionUser };
    }
    if (status === 0) {
      throw new Error(SERVER_UNREACHABLE);
    }
    throw new Error(body?.error || 'Mã OTP không đúng. Vui lòng thử lại.');
  },

  /**
   * Quên mật khẩu — bước 1: yêu cầu gửi mã OTP về email (api/auth.php:
   * action `forgot_password`). Server luôn trả thông báo chung, không tiết
   * lộ email nào có tài khoản.
   */
  async requestPasswordReset(email: string): Promise<string> {
    const { status, body } = await authRequest('forgot_password', {
      email: normalizeEmail(email),
    });
    if (status === 200 && body?.ok) {
      return body.message || 'Nếu email đã được đăng ký, mã OTP đã được gửi.';
    }
    if (status === 0) {
      throw new Error(SERVER_UNREACHABLE);
    }
    throw new Error(body?.error || 'Không gửi được mã OTP. Vui lòng thử lại.');
  },

  /**
   * Quên mật khẩu — bước 2: xác nhận OTP + đặt mật khẩu mới
   * (action `reset_password`; OTP chỉ dùng được 1 lần, hiệu lực 10 phút).
   */
  async resetPassword(email: string, otp: string, newPassword: string): Promise<string> {
    const { status, body } = await authRequest('reset_password', {
      email: normalizeEmail(email),
      otp,
      newPassword,
    });
    if (status === 200 && body?.ok) {
      return body.message || 'Đặt lại mật khẩu thành công.';
    }
    if (status === 0) {
      throw new Error(SERVER_UNREACHABLE);
    }
    throw new Error(body?.error || 'Đặt lại mật khẩu không thành công.');
  },

  /**
   * Registers a new customer account (created server-side in the `users` table).
   * - Normalizes email (trim + lowercase) before checking duplicates or saving.
   * - Accepts any valid email domain (Gmail, Outlook, company domain, etc.).
   * - Every newly registered account always has role = 'customer'.
   */
  async register(input: RegisterInput): Promise<AuthUser> {
    const normalizedEmail = normalizeEmail(input.email);
    if (!isValidEmailFormat(normalizedEmail)) {
      throw new Error('Địa chỉ email không hợp lệ.');
    }

    const { status, body } = await authRequest('register', {
      email: normalizedEmail,
      password: input.password,
      name: input.name,
      companyName: input.companyName,
      phone: input.phone,
      taxId: input.taxId,
    });

    if (status === 200 && body?.ok && body.user) {
      sessionUser = toAuthUser(body.user);
      return { ...sessionUser };
    }
    if (status === 0) {
      throw new Error(SERVER_UNREACHABLE);
    }
    throw new Error(body?.error || 'Đăng ký không thành công. Vui lòng thử lại.');
  },

  /**
   * Ends the current session on the server and clears the local copy.
   */
  async logout(): Promise<void> {
    await authRequest('logout');
    sessionUser = null;
  },

  /**
   * Re-validates the session against the server and requires the admin role.
   * If the session is missing or expired (401), triggers global 401 handling.
   */
  async requireAdminSession(): Promise<AuthUser> {
    const current = await this.me();
    if (!current) {
      this.notifyUnauthorized('Phiên đăng nhập đã hết hạn (401). Vui lòng đăng nhập lại.');
      throw new UnauthorizedError();
    }
    if (current.role !== 'admin') {
      throw new Error('Bạn không có quyền thực hiện thao tác này.');
    }
    return { ...current };
  },

  /**
   * Subscribe to 401 Unauthorized events from any service/API call.
   */
  onUnauthorized(listener: UnauthorizedListener): () => void {
    unauthorizedListeners.add(listener);
    return () => {
      unauthorizedListeners.delete(listener);
    };
  },

  /**
   * Dispatch a 401 session-expired event (used by API interceptors).
   */
  notifyUnauthorized(reason = 'Phiên đăng nhập đã hết hạn (401). Vui lòng đăng nhập lại.'): void {
    sessionUser = null;
    unauthorizedListeners.forEach((listener) => listener(reason));
  },
};
