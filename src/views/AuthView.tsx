import React, { useState, useEffect, useRef } from 'react';
import { ScrollReveal } from '../components/ScrollReveal';
import { ViewMode, UserSession } from '../types';
import { useAuth } from '../context/AuthContext';
import { normalizeEmail, isValidEmailFormat, GOOGLE_CLIENT_ID, AuthUser, authService } from '../services/auth';
import { useLanguage } from '../context/LanguageContext';
import {
  Building,
  Mail,
  Lock,
  User,
  Phone,
  Eye,
  EyeOff,
  ShieldCheck,
  LogOut,
  Loader2,
  AlertCircle,
  ArrowRight,
  Clock,
} from 'lucide-react';

interface NavigateOptions {
  replace?: boolean;
}

interface AuthViewProps {
  initialMode?: 'login' | 'signup';
  userSession?: UserSession;
  onLoginSuccess?: (session: UserSession) => void;
  onLogout?: () => void;
  onNavigate: (view: ViewMode, options?: NavigateOptions) => void;
}

interface RegisterFieldErrors {
  fullName?: string;
  company?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
  agree?: string;
}

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_SECONDS = 30;

// Kiểu tối thiểu cho Google Identity Services (script https://accounts.google.com/gsi/client)
// — không cần cài thêm package ngoài.
interface GoogleAccountsId {
  initialize: (config: {
    client_id: string;
    callback: (response: { credential?: string }) => void;
  }) => void;
  renderButton: (
    element: HTMLElement,
    options: {
      type?: string;
      theme?: string;
      size?: string;
      shape?: string;
      text?: string;
      locale?: string;
      width?: number;
    }
  ) => void;
}

function getGoogleAccountsId(): GoogleAccountsId | undefined {
  const google = (window as unknown as {
    google?: { accounts?: { id?: GoogleAccountsId } };
  }).google;
  return google?.accounts?.id;
}

function isValidVietnamPhone(rawPhone: string): boolean {
  const cleaned = rawPhone.replace(/[\s.-]/g, '');
  return /^(0|\+84)(3|5|7|8|9)\d{8}$/.test(cleaned);
}

function isStrongEnoughPassword(pwd: string): boolean {
  return (
    pwd.length >= 8 &&
    /[A-Z]/.test(pwd) &&
    /[a-z]/.test(pwd) &&
    /[0-9]/.test(pwd)
  );
}

function getPasswordStrength(
  pwd: string,
  t: (vi: string, en: string) => string
): {
  score: number;
  label: string;
  colorClass: string;
  barClass: string;
} {
  if (!pwd) {
    return {
      score: 0,
      label: t('Chưa nhập', 'Not entered'),
      colorClass: 'text-slate-400',
      barClass: 'bg-slate-200',
    };
  }
  let score = 0;
  if (pwd.length >= 8) score += 1;
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score += 1;
  if (/[0-9]/.test(pwd)) score += 1;
  if (/[^A-Za-z0-9]/.test(pwd) || pwd.length >= 12) score += 1;

  if (score <= 1) {
    return {
      score: 1,
      label: t('Yếu', 'Weak'),
      colorClass: 'text-[#ED1B24]',
      barClass: 'bg-[#ED1B24]',
    };
  }
  if (score === 2) {
    return {
      score: 2,
      label: t('Trung bình', 'Medium'),
      colorClass: 'text-amber-600',
      barClass: 'bg-amber-500',
    };
  }
  if (score === 3) {
    return {
      score: 3,
      label: t('Khá mạnh', 'Strong'),
      colorClass: 'text-[#0B5CD5]',
      barClass: 'bg-[#0B5CD5]',
    };
  }
  return {
    score: 4,
    label: t('Mạnh', 'Very Strong'),
    colorClass: 'text-emerald-600',
    barClass: 'bg-emerald-500',
  };
}

export const AuthView: React.FC<AuthViewProps> = ({
  initialMode = 'login',
  onLoginSuccess,
  onLogout,
  onNavigate,
}) => {
  const { language, t } = useLanguage();
  const { user, isAdmin, login, register, logout, authNotice, clearAuthNotice } = useAuth();

  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>(initialMode);

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form state (7 fields in exact required order)
  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agree, setAgree] = useState(false);

  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({});

  // Quên mật khẩu (OTP qua email) state
  const [forgotEmail, setForgotEmail] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [noticeMsg, setNoticeMsg] = useState('');

  // Đăng nhập Google bước 2: email đang chờ nhập OTP (null = chưa ở bước này)
  const [googleOtpEmail, setGoogleOtpEmail] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  useEffect(() => {
    setMode(initialMode);
    setErrorMsg('');
    setFieldErrors({});
  }, [initialMode]);

  // Countdown timer when locked out after 5 consecutive failed attempts
  useEffect(() => {
    if (lockoutSeconds <= 0) return;

    const timer = window.setInterval(() => {
      setLockoutSeconds((prev) => {
        if (prev <= 1) {
          setFailedAttempts(0);
          setErrorMsg('');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [lockoutSeconds]);

  const isLockedOut = mode === 'login' && lockoutSeconds > 0;

  const handleSwitchMode = (targetMode: 'login' | 'signup') => {
    setErrorMsg('');
    setNoticeMsg('');
    setFieldErrors({});
    clearAuthNotice();
    if (targetMode === 'signup') {
      setFullName('');
      setCompany('');
      setRegisterEmail('');
      setPhone('');
      setRegisterPassword('');
      setConfirmPassword('');
      setAgree(false);
    }
    setMode(targetMode);
    onNavigate(targetMode === 'signup' ? 'signup' : 'login');
  };

  // Validate individual register field
  const validateRegisterField = (
    field: keyof RegisterFieldErrors,
    values?: {
      fullName?: string;
      company?: string;
      email?: string;
      phone?: string;
      password?: string;
      confirmPassword?: string;
      agree?: boolean;
    }
  ): string | undefined => {
    const curFullName = values?.fullName !== undefined ? values.fullName : fullName;
    const curEmail = values?.email !== undefined ? values.email : registerEmail;
    const curPhone = values?.phone !== undefined ? values.phone : phone;
    const curPassword = values?.password !== undefined ? values.password : registerPassword;
    const curConfirm =
      values?.confirmPassword !== undefined ? values.confirmPassword : confirmPassword;
    const curAgree = values?.agree !== undefined ? values.agree : agree;

    switch (field) {
      case 'fullName':
        if (!curFullName.trim()) {
          return t('Họ và tên không được để trống.', 'Full name cannot be empty.');
        }
        if (curFullName.includes('@')) {
          return t(
            'Vui lòng nhập họ và tên thật (không nhập địa chỉ email).',
            'Please enter your real full name (do not enter an email address).'
          );
        }
        return undefined;
      case 'company':
        return undefined;
      case 'email': {
        const normalized = normalizeEmail(curEmail);
        if (!normalized) {
          return t('Vui lòng nhập địa chỉ email.', 'Please enter an email address.');
        }
        if (!isValidEmailFormat(normalized)) {
          return t('Email không đúng định dạng.', 'Invalid email format.');
        }
        return undefined;
      }
      case 'phone':
        if (!curPhone.trim()) {
          return t('Vui lòng nhập số điện thoại.', 'Please enter a phone number.');
        }
        if (!isValidVietnamPhone(curPhone)) {
          return t(
            'Số điện thoại Việt Nam không hợp lệ (ví dụ: 0912 345 678).',
            'Invalid Vietnam phone number (e.g., 0912 345 678).'
          );
        }
        return undefined;
      case 'password':
        if (!isStrongEnoughPassword(curPassword)) {
          return t(
            'Mật khẩu phải có tối thiểu 8 ký tự, bao gồm chữ hoa, chữ thường và số.',
            'Password must be at least 8 characters, including uppercase, lowercase, and numbers.'
          );
        }
        return undefined;
      case 'confirmPassword':
        if (!curConfirm) {
          return t('Vui lòng nhập lại mật khẩu.', 'Please re-enter your password.');
        }
        if (curConfirm !== curPassword) {
          return t('Hai mật khẩu không khớp.', 'Passwords do not match.');
        }
        return undefined;
      case 'agree':
        if (!curAgree) {
          return t(
            'Bạn phải đồng ý với điều khoản sử dụng và chính sách bảo mật.',
            'You must agree to the terms of use and privacy policy.'
          );
        }
        return undefined;
      default:
        return undefined;
    }
  };

  const handleFieldBlur = (field: keyof RegisterFieldErrors) => {
    const err = validateRegisterField(field);
    setFieldErrors((prev) => ({
      ...prev,
      [field]: err,
    }));
  };

  const validateAllRegisterFields = (): boolean => {
    const nextErrors: RegisterFieldErrors = {
      fullName: validateRegisterField('fullName'),
      email: validateRegisterField('email'),
      phone: validateRegisterField('phone'),
      password: validateRegisterField('password'),
      confirmPassword: validateRegisterField('confirmPassword'),
      agree: validateRegisterField('agree'),
    };
    setFieldErrors(nextErrors);
    return !Object.values(nextErrors).some(Boolean);
  };

  /** Luồng chung sau khi đăng nhập thành công (email/mật khẩu hoặc Google). */
  const completeLogin = (authUser: AuthUser) => {
    setFailedAttempts(0);
    setLockoutSeconds(0);

    onLoginSuccess?.({
      isLoggedIn: true,
      email: authUser.email,
      companyName: authUser.companyName || authUser.name,
      taxId: authUser.taxId || '',
      tier: 'Enterprise VIP',
      role: authUser.role,
    });

    if (authUser.role === 'admin') {
      onNavigate('admin', { replace: true });
    } else {
      onNavigate('home', { replace: true });
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || isLockedOut) return;

    setErrorMsg('');
    clearAuthNotice();
    setIsSubmitting(true);

    const cleanEmail = normalizeEmail(loginEmail);

    try {
      const authUser = await login(cleanEmail, loginPassword);
      completeLogin(authUser);
    } catch {
      const nextAttempts = failedAttempts + 1;
      setFailedAttempts(nextAttempts);
      setErrorMsg(t('Sai email hoặc mật khẩu', 'Invalid email or password'));

      if (nextAttempts >= MAX_FAILED_ATTEMPTS) {
        setLockoutSeconds(LOCKOUT_DURATION_SECONDS);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // ----- Quên mật khẩu: OTP xác nhận qua email -----
  const startForgotPassword = () => {
    setErrorMsg('');
    setNoticeMsg('');
    clearAuthNotice();
    setForgotEmail(loginEmail); // tiền điền email đang nhập dở
    setOtpSent(false);
    setOtpCode('');
    setNewPassword('');
    setConfirmNewPassword('');
    setMode('forgot');
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrorMsg('');
    setNoticeMsg('');
    clearAuthNotice();

    const email = normalizeEmail(forgotEmail);
    if (!isValidEmailFormat(email)) {
      setErrorMsg(t('Email không đúng định dạng.', 'Invalid email format.'));
      return;
    }

    setIsSubmitting(true);
    try {
      const msg = await authService.requestPasswordReset(email);
      setNoticeMsg(msg);
      setOtpSent(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : t('Không gửi được mã OTP.', 'Could not send the OTP.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrorMsg('');
    setNoticeMsg('');
    clearAuthNotice();

    const email = normalizeEmail(forgotEmail);
    const otp = otpCode.trim();

    if (!/^[0-9]{6}$/.test(otp)) {
      setErrorMsg(t('Mã OTP gồm 6 chữ số.', 'The OTP must be 6 digits.'));
      return;
    }
    if (!isStrongEnoughPassword(newPassword)) {
      setErrorMsg(
        t(
          'Mật khẩu phải có tối thiểu 8 ký tự, bao gồm chữ hoa, chữ thường và số.',
          'Password must be at least 8 characters, including uppercase, lowercase, and numbers.'
        )
      );
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErrorMsg(t('Hai mật khẩu không khớp.', 'Passwords do not match.'));
      return;
    }

    setIsSubmitting(true);
    try {
      const msg = await authService.resetPassword(email, otp, newPassword);
      // Thành công -> về form đăng nhập với email đã điền sẵn
      setMode('login');
      setLoginEmail(email);
      setLoginPassword('');
      setOtpSent(false);
      setOtpCode('');
      setNewPassword('');
      setConfirmNewPassword('');
      setNoticeMsg(msg);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : t('Đặt lại mật khẩu không thành công.', 'Password reset failed.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // ----- Đăng nhập bằng Google (Google Identity Services) -----
  const googleBtnRef = useRef<HTMLDivElement | null>(null);
  const googleCredentialHandlerRef = useRef<(credential: string) => void>(() => {});

  const handleGoogleCredential = async (credential: string) => {
    if (isSubmitting || isLockedOut) return;

    setErrorMsg('');
    setNoticeMsg('');
    clearAuthNotice();
    setIsSubmitting(true);

    try {
      // Bước 1: xác minh Google ID token ở server -> server gửi OTP về email
      const step1 = await authService.loginWithGoogle(credential);
      if (step1.requiresOtp) {
        setGoogleOtpEmail(step1.email);
        setOtpCode('');
        setNoticeMsg(
          t(
            `Mã xác nhận đã được gửi tới ${step1.email}. Vui lòng kiểm tra hộp thư (kể cả Spam) và nhập mã để hoàn tất đăng nhập.`,
            `A verification code has been sent to ${step1.email}. Check your inbox (and Spam) and enter the code to finish signing in.`
          )
        );
        return;
      }
      completeLogin(step1.user);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : t('Đăng nhập bằng Google không thành công.', 'Google sign-in failed.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || !googleOtpEmail) return;

    setErrorMsg('');
    setNoticeMsg('');
    clearAuthNotice();

    const otp = otpCode.trim();
    if (!/^[0-9]{6}$/.test(otp)) {
      setErrorMsg(t('Mã OTP gồm 6 chữ số.', 'The OTP must be 6 digits.'));
      return;
    }

    setIsSubmitting(true);
    try {
      // Bước 2: xác nhận OTP -> server tạo session
      const authUser = await authService.verifyGoogleOtp(googleOtpEmail, otp);
      setGoogleOtpEmail(null);
      setOtpCode('');
      completeLogin(authUser);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : t('Mã OTP không đúng.', 'Incorrect OTP.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Luôn giữ bản mới nhất của handler (tránh stale closure trong callback Google)
  useEffect(() => {
    googleCredentialHandlerRef.current = (credential: string) => {
      void handleGoogleCredential(credential);
    };
  });

  // Tải script GSI + vẽ nút "Đăng nhập bằng Google" khi đang ở form đăng nhập.
  // Google quy định ngôn ngữ nút qua tham số hl= của script — nên khi đổi
  // ngôn ngữ trang (VI/EN) phải gỡ + tải lại script cho khớp bản dịch.
  useEffect(() => {
    if (mode !== 'login' || !GOOGLE_CLIENT_ID) return;
    const hl = language === 'en' ? 'en' : 'vi';

    const renderGoogleButton = () => {
      const gsi = getGoogleAccountsId();
      if (!gsi || !googleBtnRef.current) return;
      gsi.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (response) => {
          if (response.credential) {
            googleCredentialHandlerRef.current(response.credential);
          }
        },
      });
      // Xóa nút cũ (nếu có) trước khi vẽ lại
      googleBtnRef.current.innerHTML = '';
      gsi.renderButton(googleBtnRef.current, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        text: 'signin_with',
        // Google GIS dùng tham số `locale` (không phải `language`) để cố định
        // ngôn ngữ chữ trên nút — nếu bỏ qua, nút chạy theo ngôn ngữ trình duyệt.
        locale: hl,
        width: 340,
      });
    };

    const SCRIPT_ID = 'google-gsi-client';
    // Gỡ script cũ + XOÁ object google cũ khỏi window — nếu không, code cũ
    // (đã tải với ngôn ngữ trước) vẫn tự vẽ lại nút bằng ngôn ngữ cũ ~2s sau.
    document.getElementById(SCRIPT_ID)?.remove();
    try {
      delete (window as unknown as { google?: unknown }).google;
    } catch {
      // bỏ qua nếu trình duyệt không cho xoá
    }
    const script = document.createElement('script');
    script.id = SCRIPT_ID;
    script.src = `https://accounts.google.com/gsi/client?hl=${hl}`;
    script.async = true;
    script.defer = true;
    script.onload = renderGoogleButton;
    document.head.appendChild(script);
  }, [mode, language]);

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrorMsg('');
    clearAuthNotice();

    if (!validateAllRegisterFields()) {
      return;
    }

    setIsSubmitting(true);
    const cleanEmail = normalizeEmail(registerEmail);
    const cleanPhone = phone.replace(/[\s.-]/g, '');

    try {
      const authUser = await register({
        email: cleanEmail,
        password: registerPassword,
        name: fullName.trim(),
        companyName: company.trim(),
        phone: cleanPhone,
      });

      onLoginSuccess?.({
        isLoggedIn: true,
        email: authUser.email,
        companyName: authUser.companyName || authUser.name,
        taxId: authUser.taxId || '',
        tier: 'Standard',
        role: 'customer',
      });

      onNavigate('home', { replace: true });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t('Đăng ký không thành công.', 'Registration failed.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    onLogout?.();
  };

  const passwordStrength = getPasswordStrength(registerPassword, t);

  // If already logged in, display account summary card
  if (user) {
    return (
      <div className="w-full max-w-[1280px] mx-auto px-6 md:px-8 pt-28 md:pt-36 pb-24">
        <ScrollReveal delay={0.05} distance={20}>
          <div className="max-w-xl mx-auto glass-card rounded-3xl p-8 sm:p-10 relative overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#0B5CD5]/12 pb-6 mb-6">
              <div>
                <span className="text-xs font-semibold text-[#0B5CD5] uppercase tracking-wider">
                  MobiFone Digital Solutions
                </span>
                <h2 className="text-2xl font-bold text-[#0A1F44] mt-1">
                  Thông tin Tài khoản
                </h2>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-[#0B5CD5]/10 flex items-center justify-center text-[#0B5CD5]">
                <Building className="w-6 h-6" />
              </div>
            </div>

            <div className="glass-subcard rounded-2xl p-6 mb-6 flex flex-col gap-3 text-xs">
              <div className="flex justify-between py-1.5 border-b border-[#0B5CD5]/10">
                <span className="text-[#334155]">Email:</span>
                <span className="font-bold text-[#0A1F44] text-sm">{user.email}</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-[#334155]">Đơn vị:</span>
                <span className="font-semibold text-[#0A1F44]">
                  {user.companyName || user.name}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              {isAdmin && (
                <button
                  onClick={() => onNavigate('admin', { replace: true })}
                  className="sm:col-span-2 py-3 px-4 bg-[#0B5CD5] hover:bg-[#094BB3] text-white rounded-full text-xs font-semibold text-center transition-all shadow-md flex items-center justify-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Chuyển tới trang Quản trị</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                onClick={() => onNavigate('home', { replace: true })}
                className="py-2.5 px-4 glass-subcard hover:bg-white/70 text-[#0A1F44] rounded-full text-xs font-semibold text-center transition-all"
              >
                Về Trang chủ
              </button>
              <button
                onClick={() => onNavigate('products')}
                className="py-2.5 px-4 glass-subcard hover:bg-white/70 text-[#0A1F44] rounded-full text-xs font-semibold text-center transition-all"
              >
                Danh mục Giải pháp
              </button>
            </div>

            <div className="pt-4 border-t border-[#0B5CD5]/12 flex justify-end items-center text-xs">
              <button
                onClick={handleSignOut}
                className="text-[#ED1B24] font-semibold hover:underline flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Đăng xuất</span>
              </button>
            </div>
          </div>
        </ScrollReveal>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1280px] mx-auto px-6 md:px-8 pt-28 md:pt-36 pb-24">
      <div className="max-w-md mx-auto">
        <ScrollReveal delay={0.05} distance={18}>
          <div className="glass-card rounded-3xl p-7 sm:p-9 relative overflow-hidden">
            <div className="mb-6">
              <span className="text-[11px] font-semibold text-[#0B5CD5] uppercase tracking-wider">
                MobiFone Digital Solutions
              </span>
              <h1 className="text-2xl font-bold text-[#0A1F44] mt-1">
                {mode === 'login'
                  ? 'Đăng nhập'
                  : mode === 'forgot'
                    ? t('Quên mật khẩu', 'Forgot Password')
                    : 'Đăng ký tài khoản'}
              </h1>
              <p className="text-xs text-[#334155] mt-1">
                {mode === 'login'
                  ? 'Nhập thông tin tài khoản của bạn để tiếp tục.'
                  : mode === 'forgot'
                    ? t(
                        'Nhập email đã đăng ký để nhận mã OTP đặt lại mật khẩu.',
                        'Enter your registered email to receive a password reset OTP.'
                      )
                    : 'Tạo tài khoản khách hàng để đăng ký tư vấn và dùng thử giải pháp.'}
              </p>
            </div>

            {/* Session Expired (401) Banner */}
            {authNotice && (
              <div
                role="alert"
                className="mb-4 p-3.5 rounded-xl bg-amber-50/90 border border-amber-300/80 text-xs text-amber-900 font-medium flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <span>{authNotice}</span>
                </div>
              </div>
            )}

            {/* Generic Error Message */}
            {errorMsg && (
              <div
                role="alert"
                className="mb-4 p-3.5 rounded-xl bg-red-50/90 border border-red-200 text-xs text-[#ED1B24] font-semibold flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 text-[#ED1B24] shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Success / Info Notice (gửi OTP, đặt lại mật khẩu thành công...) */}
            {noticeMsg && (
              <div
                role="status"
                className="mb-4 p-3.5 rounded-xl bg-emerald-50/90 border border-emerald-200 text-xs text-emerald-800 font-semibold flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{noticeMsg}</span>
              </div>
            )}

            {/* 5-Attempt Lockout Countdown Notice */}
            {isLockedOut && (
              <div
                role="alert"
                className="mb-4 p-3.5 rounded-xl bg-amber-50/95 border border-amber-300 text-xs text-amber-900 font-semibold flex items-center gap-2"
              >
                <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  {language === 'en' ? (
                    <>
                      You entered incorrect credentials {MAX_FAILED_ATTEMPTS} consecutive times. Please try again in{' '}
                      <strong className="font-mono text-[#ED1B24]">{lockoutSeconds}s</strong>.
                    </>
                  ) : (
                    <>
                      Bạn đã nhập sai {MAX_FAILED_ATTEMPTS} lần liên tiếp. Vui lòng thử lại sau{' '}
                      <strong className="font-mono text-[#ED1B24]">{lockoutSeconds}s</strong>.
                    </>
                  )}
                </span>
              </div>
            )}

            {mode === 'login' && googleOtpEmail ? (
              <form key="google-otp-form" onSubmit={handleGoogleOtpSubmit} className="flex flex-col gap-4">
                <div className="p-3.5 rounded-xl bg-[#0B5CD5]/5 border border-[#0B5CD5]/15 text-[11px] leading-relaxed text-[#334155] flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#0B5CD5] shrink-0 mt-0.5" />
                  <span>
                    {t(
                      `Bạn đã đăng nhập bằng Google với email ${googleOtpEmail}. Nhập mã xác nhận 6 chữ số vừa gửi tới hộp thư để hoàn tất.`,
                      `You signed in with Google as ${googleOtpEmail}. Enter the 6-digit code sent to your inbox to finish.`
                    )}
                  </span>
                </div>

                <div>
                  <label
                    htmlFor="google-otp"
                    className="block text-xs font-semibold text-[#0A1F44] mb-1.5"
                  >
                    {t('Mã xác nhận (6 chữ số)', 'Verification code (6 digits)')}
                  </label>
                  <div className="relative">
                    <ShieldCheck className="w-4 h-4 text-[#334155] absolute left-3.5 top-3" />
                    <input
                      id="google-otp"
                      name="googleOtp"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={6}
                      required
                      autoFocus
                      disabled={isSubmitting}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, ''))}
                      placeholder="••••••"
                      autoComplete="one-time-code"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-white/80 border border-[#0B5CD5]/20 rounded-xl text-sm font-mono tracking-[0.5em] text-[#0A1F44] placeholder:text-slate-400 focus:outline-none focus:border-[#0B5CD5] focus:bg-white transition-all disabled:opacity-60"
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {t('Mã có hiệu lực 10 phút.', 'The code is valid for 10 minutes.')}
                  </p>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 bg-[#0B5CD5] hover:bg-[#094BB3] disabled:bg-slate-400 disabled:shadow-none text-white rounded-full text-xs font-semibold shadow-[0_6px_20px_-2px_rgba(11,92,213,0.35)] transition-all flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{t('Đang xử lý...', 'Processing...')}</span>
                      </>
                    ) : (
                      <span>{t('Xác nhận & đăng nhập', 'Confirm & sign in')}</span>
                    )}
                  </button>
                </div>

                <div className="pt-3 border-t border-[#0B5CD5]/10 text-center text-xs text-[#334155]">
                  <button
                    type="button"
                    onClick={() => {
                      setGoogleOtpEmail(null);
                      setOtpCode('');
                      setNoticeMsg('');
                      setErrorMsg('');
                    }}
                    className="text-[#0B5CD5] font-semibold hover:underline"
                  >
                    ← {t('Dùng cách đăng nhập khác', 'Use another sign-in method')}
                  </button>
                </div>
              </form>
            ) : mode === 'forgot' ? (
              <form
                key="forgot-form"
                onSubmit={otpSent ? handleResetSubmit : handleForgotSubmit}
                className="flex flex-col gap-4"
              >
                {!otpSent ? (
                  <>
                    <div>
                      <label
                        htmlFor="forgot-email"
                        className="block text-xs font-semibold text-[#0A1F44] mb-1.5"
                      >
                        {t('Email đã đăng ký', 'Registered email')}
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-[#334155] absolute left-3.5 top-3" />
                        <input
                          id="forgot-email"
                          name="forgotEmail"
                          type="email"
                          required
                          disabled={isSubmitting}
                          value={forgotEmail}
                          onChange={(e) => setForgotEmail(e.target.value)}
                          placeholder="ten@gmail.com"
                          autoComplete="username"
                          className="w-full pl-10 pr-3.5 py-2.5 bg-white/80 border border-[#0B5CD5]/20 rounded-xl text-xs text-[#0A1F44] placeholder:text-slate-400 focus:outline-none focus:border-[#0B5CD5] focus:bg-white transition-all disabled:opacity-60"
                        />
                      </div>
                    </div>

                    <p className="text-[11px] leading-relaxed text-[#334155]">
                      {t(
                        'Nhập email đã đăng ký. Hệ thống sẽ gửi mã OTP 6 chữ số (hiệu lực 10 phút) để đặt lại mật khẩu.',
                        'Enter your registered email. We will send a 6-digit OTP (valid for 10 minutes) to reset your password.'
                      )}
                    </p>

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-3 bg-[#0B5CD5] hover:bg-[#094BB3] disabled:bg-slate-400 disabled:shadow-none text-white rounded-full text-xs font-semibold shadow-[0_6px_20px_-2px_rgba(11,92,213,0.35)] transition-all flex items-center justify-center gap-2"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>{t('Đang gửi...', 'Sending...')}</span>
                          </>
                        ) : (
                          <span>{t('Gửi mã OTP', 'Send OTP')}</span>
                        )}
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="text-[11px] leading-relaxed text-[#334155]">
                      {t(
                        `Mã OTP đã được gửi tới ${forgotEmail}. Kiểm tra hộp thư (kể cả mục Spam) và nhập mã kèm mật khẩu mới.`,
                        `An OTP has been sent to ${forgotEmail}. Check your inbox (and Spam) and enter the code with your new password.`
                      )}
                    </p>

                    <div>
                      <label
                        htmlFor="forgot-otp"
                        className="block text-xs font-semibold text-[#0A1F44] mb-1.5"
                      >
                        {t('Mã OTP (6 chữ số)', 'OTP code (6 digits)')}
                      </label>
                      <div className="relative">
                        <ShieldCheck className="w-4 h-4 text-[#334155] absolute left-3.5 top-3" />
                        <input
                          id="forgot-otp"
                          name="forgotOtp"
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          maxLength={6}
                          required
                          disabled={isSubmitting}
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, ''))}
                          placeholder="••••••"
                          autoComplete="one-time-code"
                          className="w-full pl-10 pr-3.5 py-2.5 bg-white/80 border border-[#0B5CD5]/20 rounded-xl text-sm font-mono tracking-[0.5em] text-[#0A1F44] placeholder:text-slate-400 focus:outline-none focus:border-[#0B5CD5] focus:bg-white transition-all disabled:opacity-60"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="forgot-new-password"
                        className="block text-xs font-semibold text-[#0A1F44] mb-1.5"
                      >
                        {t('Mật khẩu mới', 'New password')}
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-[#334155] absolute left-3.5 top-3" />
                        <input
                          id="forgot-new-password"
                          name="forgotNewPassword"
                          type={showNewPassword ? 'text' : 'password'}
                          required
                          disabled={isSubmitting}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="••••••••"
                          autoComplete="new-password"
                          className="w-full pl-10 pr-10 py-2.5 bg-white/80 border border-[#0B5CD5]/20 rounded-xl text-xs text-[#0A1F44] placeholder:text-slate-400 focus:outline-none focus:border-[#0B5CD5] focus:bg-white transition-all disabled:opacity-60"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword((prev) => !prev)}
                          aria-label={showNewPassword ? t('Ẩn mật khẩu', 'Hide password') : t('Hiện mật khẩu', 'Show password')}
                          className="absolute right-3 top-2.5 text-[#334155] hover:text-[#0B5CD5] p-0.5 transition-colors cursor-pointer"
                        >
                          {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {t('Tối thiểu 8 ký tự, gồm chữ hoa, chữ thường và số.', 'At least 8 characters, with uppercase, lowercase and numbers.')}
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="forgot-confirm-password"
                        className="block text-xs font-semibold text-[#0A1F44] mb-1.5"
                      >
                        {t('Nhập lại mật khẩu mới', 'Confirm new password')}
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-[#334155] absolute left-3.5 top-3" />
                        <input
                          id="forgot-confirm-password"
                          name="forgotConfirmPassword"
                          type={showNewPassword ? 'text' : 'password'}
                          required
                          disabled={isSubmitting}
                          value={confirmNewPassword}
                          onChange={(e) => setConfirmNewPassword(e.target.value)}
                          placeholder="••••••••"
                          autoComplete="new-password"
                          className="w-full pl-10 pr-3.5 py-2.5 bg-white/80 border border-[#0B5CD5]/20 rounded-xl text-xs text-[#0A1F44] placeholder:text-slate-400 focus:outline-none focus:border-[#0B5CD5] focus:bg-white transition-all disabled:opacity-60"
                        />
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-3 bg-[#0B5CD5] hover:bg-[#094BB3] disabled:bg-slate-400 disabled:shadow-none text-white rounded-full text-xs font-semibold shadow-[0_6px_20px_-2px_rgba(11,92,213,0.35)] transition-all flex items-center justify-center gap-2"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>{t('Đang xử lý...', 'Processing...')}</span>
                          </>
                        ) : (
                          <span>{t('Xác nhận & đặt lại mật khẩu', 'Confirm & reset password')}</span>
                        )}
                      </button>
                    </div>
                  </>
                )}

                <div className="pt-3 border-t border-[#0B5CD5]/10 text-center text-xs text-[#334155]">
                  <button
                    type="button"
                    onClick={() => handleSwitchMode('login')}
                    className="text-[#0B5CD5] font-semibold hover:underline"
                  >
                    ← {t('Quay lại đăng nhập', 'Back to sign in')}
                  </button>
                </div>
              </form>
            ) : mode === 'login' ? (
              <form key="login-form" onSubmit={handleLoginSubmit} className="flex flex-col gap-4">
                <div>
                  <label
                    htmlFor="login-email"
                    className="block text-xs font-semibold text-[#0A1F44] mb-1.5"
                  >
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#334155] absolute left-3.5 top-3" />
                    <input
                      key="login-email-input"
                      id="login-email"
                      name="loginEmail"
                      type="email"
                      required
                      disabled={isSubmitting || isLockedOut}
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="ten@gmail.com"
                      autoComplete="username"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-white/80 border border-[#0B5CD5]/20 rounded-xl text-xs text-[#0A1F44] placeholder:text-slate-400 focus:outline-none focus:border-[#0B5CD5] focus:bg-white transition-all disabled:opacity-60"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-[#0A1F44] mb-1.5"
                  >
                    Mật khẩu
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#334155] absolute left-3.5 top-3" />
                    <input
                      key="login-password-input"
                      id="login-password"
                      name="loginPassword"
                      type={showLoginPassword ? 'text' : 'password'}
                      required
                      disabled={isSubmitting || isLockedOut}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      className="w-full pl-10 pr-10 py-2.5 bg-white/80 border border-[#0B5CD5]/20 rounded-xl text-xs text-[#0A1F44] placeholder:text-slate-400 focus:outline-none focus:border-[#0B5CD5] focus:bg-white transition-all disabled:opacity-60"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword((prev) => !prev)}
                      aria-label={showLoginPassword ? t('Ẩn mật khẩu', 'Hide password') : t('Hiện mật khẩu', 'Show password')}
                      className="absolute right-3 top-2.5 text-[#334155] hover:text-[#0B5CD5] p-0.5 transition-colors cursor-pointer"
                    >
                      {showLoginPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex justify-end -mt-1">
                  <button
                    type="button"
                    onClick={startForgotPassword}
                    className="text-[11px] font-semibold text-[#0B5CD5] hover:underline cursor-pointer"
                  >
                    {t('Quên mật khẩu?', 'Forgot password?')}
                  </button>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting || isLockedOut}
                    className="w-full py-3 bg-[#0B5CD5] hover:bg-[#094BB3] disabled:bg-slate-400 disabled:shadow-none text-white rounded-full text-xs font-semibold shadow-[0_6px_20px_-2px_rgba(11,92,213,0.35)] transition-all flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Đang đăng nhập...</span>
                      </>
                    ) : isLockedOut ? (
                      <>
                        <Clock className="w-4 h-4" />
                        <span>{t('Tạm khóa', 'Locked')} ({lockoutSeconds}s)</span>
                      </>
                    ) : (
                      <span>Đăng nhập</span>
                    )}
                  </button>
                </div>

                {GOOGLE_CLIENT_ID && (
                  <div className="pt-1">
                    <div className="flex items-center gap-3" aria-hidden="true">
                      <span className="h-px flex-1 bg-[#0B5CD5]/10" />
                      <span className="text-[11px] text-slate-400">{t('hoặc', 'or')}</span>
                      <span className="h-px flex-1 bg-[#0B5CD5]/10" />
                    </div>
                    {/* key={language}: đổi ngôn ngữ -> React tạo div MỚI, script Google
                        cũ (nếu còn tự vẽ lại) chỉ vẽ vào div cũ đã bị tháo ra */}
                    <div
                      key={language}
                      className="mt-3 flex justify-center google-btn-wrap"
                      ref={googleBtnRef}
                    />
                    <p className="mt-2 text-center text-[10px] text-slate-400">
                      {t(
                        'Lần đầu đăng nhập bằng Google, hệ thống tự tạo tài khoản khách hàng cho bạn.',
                        'On first Google sign-in, a customer account is created for you automatically.'
                      )}
                    </p>
                  </div>
                )}

                <div className="pt-3 border-t border-[#0B5CD5]/10 text-center text-xs text-[#334155]">
                  <span>{t('Chưa có tài khoản khách hàng?', "Don't have a customer account?")} </span>
                  <button
                    type="button"
                    onClick={() => handleSwitchMode('signup')}
                    className="text-[#0B5CD5] font-semibold hover:underline"
                  >
                    Đăng ký ngay
                  </button>
                </div>
              </form>
            ) : (
              <form key="register-form" onSubmit={handleRegisterSubmit} noValidate className="flex flex-col gap-4">
                {/* 1. Họ và tên */}
                <div>
                  <label
                    htmlFor="fullName"
                    className="block text-xs font-semibold text-[#0A1F44] mb-1.5"
                  >
                    Họ và tên
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#334155] absolute left-3.5 top-3" />
                    <input
                      key="register-fullName-input"
                      id="fullName"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      disabled={isSubmitting}
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (fieldErrors.fullName) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            fullName: validateRegisterField('fullName', {
                              fullName: e.target.value,
                            }),
                          }));
                        }
                      }}
                      onBlur={() => handleFieldBlur('fullName')}
                      placeholder="Nguyễn Văn A"
                      className={`w-full pl-10 pr-3.5 py-2.5 bg-white/80 border rounded-xl text-xs text-[#0A1F44] placeholder:text-slate-400 focus:outline-none focus:bg-white transition-all disabled:opacity-60 ${
                        fieldErrors.fullName
                          ? 'border-[#ED1B24] focus:border-[#ED1B24]'
                          : 'border-[#0B5CD5]/20 focus:border-[#0B5CD5]'
                      }`}
                    />
                  </div>
                  {fieldErrors.fullName && (
                    <p className="mt-1 text-[11px] font-medium text-[#ED1B24]">
                      {fieldErrors.fullName}
                    </p>
                  )}
                </div>

                {/* 2. Tên doanh nghiệp / Đơn vị (tùy chọn) */}
                <div>
                  <label
                    htmlFor="company"
                    className="block text-xs font-semibold text-[#0A1F44] mb-1.5"
                  >
                    Tên doanh nghiệp / Đơn vị (tùy chọn)
                  </label>
                  <div className="relative">
                    <Building className="w-4 h-4 text-[#334155] absolute left-3.5 top-3" />
                    <input
                      id="company"
                      name="company"
                      type="text"
                      autoComplete="organization"
                      disabled={isSubmitting}
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      onBlur={() => handleFieldBlur('company')}
                      placeholder="Công ty TNHH ABC"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-white/80 border border-[#0B5CD5]/20 rounded-xl text-xs text-[#0A1F44] placeholder:text-slate-400 focus:outline-none focus:border-[#0B5CD5] focus:bg-white transition-all disabled:opacity-60"
                    />
                  </div>
                </div>

                {/* 3. Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="block text-xs font-semibold text-[#0A1F44] mb-1.5"
                  >
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#334155] absolute left-3.5 top-3" />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      disabled={isSubmitting}
                      value={registerEmail}
                      onChange={(e) => {
                        setRegisterEmail(e.target.value);
                        if (fieldErrors.email) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            email: validateRegisterField('email', {
                              email: e.target.value,
                            }),
                          }));
                        }
                      }}
                      onBlur={() => handleFieldBlur('email')}
                      placeholder="ten@gmail.com"
                      className={`w-full pl-10 pr-3.5 py-2.5 bg-white/80 border rounded-xl text-xs text-[#0A1F44] placeholder:text-slate-400 focus:outline-none focus:bg-white transition-all disabled:opacity-60 ${
                        fieldErrors.email
                          ? 'border-[#ED1B24] focus:border-[#ED1B24]'
                          : 'border-[#0B5CD5]/20 focus:border-[#0B5CD5]'
                      }`}
                    />
                  </div>
                  {fieldErrors.email && (
                    <p className="mt-1 text-[11px] font-medium text-[#ED1B24]">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                {/* 4. Số điện thoại */}
                <div>
                  <label
                    htmlFor="phone"
                    className="block text-xs font-semibold text-[#0A1F44] mb-1.5"
                  >
                    Số điện thoại
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#334155] absolute left-3.5 top-3" />
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      disabled={isSubmitting}
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (fieldErrors.phone) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            phone: validateRegisterField('phone', {
                              phone: e.target.value,
                            }),
                          }));
                        }
                      }}
                      onBlur={() => handleFieldBlur('phone')}
                      placeholder="0912 345 678"
                      className={`w-full pl-10 pr-3.5 py-2.5 bg-white/80 border rounded-xl text-xs text-[#0A1F44] placeholder:text-slate-400 focus:outline-none focus:bg-white transition-all disabled:opacity-60 ${
                        fieldErrors.phone
                          ? 'border-[#ED1B24] focus:border-[#ED1B24]'
                          : 'border-[#0B5CD5]/20 focus:border-[#0B5CD5]'
                      }`}
                    />
                  </div>
                  {fieldErrors.phone && (
                    <p className="mt-1 text-[11px] font-medium text-[#ED1B24]">
                      {fieldErrors.phone}
                    </p>
                  )}
                </div>

                {/* 5. Mật khẩu */}
                <div>
                  <label
                    htmlFor="password"
                    className="block text-xs font-semibold text-[#0A1F44] mb-1.5"
                  >
                    Mật khẩu
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#334155] absolute left-3.5 top-3" />
                    <input
                      id="password"
                      name="password"
                      type={showRegisterPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      disabled={isSubmitting}
                      value={registerPassword}
                      onChange={(e) => {
                        const nextVal = e.target.value;
                        setRegisterPassword(nextVal);
                        if (fieldErrors.password) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            password: validateRegisterField('password', {
                              password: nextVal,
                            }),
                          }));
                        }
                        if (fieldErrors.confirmPassword && confirmPassword) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            confirmPassword: validateRegisterField('confirmPassword', {
                              password: nextVal,
                              confirmPassword,
                            }),
                          }));
                        }
                      }}
                      onBlur={() => handleFieldBlur('password')}
                      placeholder="Tối thiểu 8 ký tự"
                      className={`w-full pl-10 pr-10 py-2.5 bg-white/80 border rounded-xl text-xs text-[#0A1F44] placeholder:text-slate-400 focus:outline-none focus:bg-white transition-all disabled:opacity-60 ${
                        fieldErrors.password
                          ? 'border-[#ED1B24] focus:border-[#ED1B24]'
                          : 'border-[#0B5CD5]/20 focus:border-[#0B5CD5]'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegisterPassword((prev) => !prev)}
                      aria-label={showRegisterPassword ? t('Ẩn mật khẩu', 'Hide password') : t('Hiện mật khẩu', 'Show password')}
                      className="absolute right-3 top-2.5 text-[#334155] hover:text-[#0B5CD5] p-0.5 transition-colors"
                    >
                      {showRegisterPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {/* Chỉ báo độ mạnh mật khẩu */}
                  <div className="mt-2">
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((level) => (
                        <div
                          key={level}
                          className={`h-1 rounded-full transition-colors ${
                            passwordStrength.score >= level
                              ? passwordStrength.barClass
                              : 'bg-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center justify-between mt-1 text-[11px]">
                      <span className="text-[#334155]">Độ mạnh mật khẩu:</span>
                      <span className={`font-semibold ${passwordStrength.colorClass}`}>
                        {passwordStrength.label}
                      </span>
                    </div>
                  </div>

                  {fieldErrors.password && (
                    <p className="mt-1 text-[11px] font-medium text-[#ED1B24]">
                      {fieldErrors.password}
                    </p>
                  )}
                </div>

                {/* 6. Nhập lại mật khẩu */}
                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="block text-xs font-semibold text-[#0A1F44] mb-1.5"
                  >
                    Nhập lại mật khẩu
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#334155] absolute left-3.5 top-3" />
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      disabled={isSubmitting}
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (fieldErrors.confirmPassword) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            confirmPassword: validateRegisterField('confirmPassword', {
                              confirmPassword: e.target.value,
                            }),
                          }));
                        }
                      }}
                      onBlur={() => handleFieldBlur('confirmPassword')}
                      placeholder="Nhập lại mật khẩu"
                      className={`w-full pl-10 pr-10 py-2.5 bg-white/80 border rounded-xl text-xs text-[#0A1F44] placeholder:text-slate-400 focus:outline-none focus:bg-white transition-all disabled:opacity-60 ${
                        fieldErrors.confirmPassword
                          ? 'border-[#ED1B24] focus:border-[#ED1B24]'
                          : 'border-[#0B5CD5]/20 focus:border-[#0B5CD5]'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={showConfirmPassword ? t('Ẩn mật khẩu nhập lại', 'Hide confirm password') : t('Hiện mật khẩu nhập lại', 'Show confirm password')}
                      className="absolute right-3 top-2.5 text-[#334155] hover:text-[#0B5CD5] p-0.5 transition-colors"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {fieldErrors.confirmPassword && (
                    <p className="mt-1 text-[11px] font-medium text-[#ED1B24]">
                      {fieldErrors.confirmPassword}
                    </p>
                  )}
                </div>

                {/* 7. Ô tích đồng ý điều khoản */}
                <div>
                  <div className="flex items-start gap-2.5">
                    <input
                      id="agree"
                      name="agree"
                      type="checkbox"
                      disabled={isSubmitting}
                      checked={agree}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setAgree(checked);
                        setFieldErrors((prev) => ({
                          ...prev,
                          agree: validateRegisterField('agree', { agree: checked }),
                        }));
                      }}
                      onBlur={() => handleFieldBlur('agree')}
                      className="mt-0.5 w-4 h-4 rounded border-[#0B5CD5]/30 text-[#0B5CD5] focus:ring-[#0B5CD5]"
                    />
                    <label
                      htmlFor="agree"
                      className="text-xs text-[#0A1F44] leading-snug cursor-pointer select-none"
                    >
                      Tôi đồng ý với điều khoản sử dụng và chính sách bảo mật
                    </label>
                  </div>
                  {fieldErrors.agree && (
                    <p className="mt-1 text-[11px] font-medium text-[#ED1B24]">
                      {fieldErrors.agree}
                    </p>
                  )}
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 bg-[#0B5CD5] hover:bg-[#094BB3] disabled:bg-slate-400 disabled:shadow-none text-white rounded-full text-xs font-semibold shadow-[0_6px_20px_-2px_rgba(11,92,213,0.35)] transition-all flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Đang tạo tài khoản...</span>
                      </>
                    ) : (
                      <span>Đăng ký</span>
                    )}
                  </button>
                </div>

                <div className="pt-3 border-t border-[#0B5CD5]/10 text-center text-xs text-[#334155]">
                  <span>{t('Đã có tài khoản?', 'Already have an account?')} </span>
                  <button
                    type="button"
                    onClick={() => handleSwitchMode('login')}
                    className="text-[#0B5CD5] font-semibold hover:underline"
                  >
                    Đăng nhập
                  </button>
                </div>
              </form>
            )}
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
};
