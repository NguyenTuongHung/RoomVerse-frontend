import { useEffect, useState, type FormEvent } from 'react';
import {
  forgotPassword,
  listUsers,
  login,
  register,
  resetPassword,
  updateMe,
  updateUserRole,
} from './authApi';
import type { Role, UserProfile } from './types';

const GMAIL_REGEX = /^[A-Za-z0-9._%+-]+@gmail\.com$/i;

function getPasswordChecks(pw: string) {
  return {
    length: pw.length >= 8,
    upper: /[A-Z]/.test(pw),
    lower: /[a-z]/.test(pw),
    digit: /\d/.test(pw),
    special: /[^A-Za-z0-9]/.test(pw),
  };
}

function isStrongPassword(pw: string) {
  const c = getPasswordChecks(pw);
  return c.length && c.upper && c.lower && c.digit && c.special;
}

const ROLE_BADGE_STYLES: Record<Role, string> = {
  CUSTOMER: 'bg-[#FAF7F2] text-[#2E2620] ring-1 ring-[#E7E0D6]',
  ADMIN: 'bg-[#6B7559]/15 text-[#6B7559]',
};

const ROLE_LABELS: Record<Role, string> = {
  CUSTOMER: 'Người dùng',
  ADMIN: 'Quản trị',
};

function EyeToggle({ shown, onToggle }: { shown: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="absolute right-3 top-1/2 min-h-0 -translate-y-1/2 cursor-pointer text-xs font-medium text-[#665B52] hover:text-[#2E2620]"
    >
      {shown ? 'Ẩn' : 'Hiện'}
    </button>
  );
}

function AuthBrandPanel({ headline, subtitle }: { headline: string; subtitle: string }) {
  return (
    <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#2E2620] via-[#3B3027] to-[#1F1914] p-10 text-[#FAF7F2] md:flex">
      <div
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            'linear-gradient(to right, #D8C3A5 1px, transparent 1px), linear-gradient(to bottom, #D8C3A5 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />
      <div className="relative z-10 flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#B5562F] text-white">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5L12 4l9 6.5V19a1 1 0 01-1 1h-5.5v-5.5h-5V20H4a1 1 0 01-1-1v-8.5z" />
          </svg>
        </div>
        <span className="text-base font-bold tracking-wide">THANH NỘI THẤT</span>
      </div>

      <div className="relative z-10 my-10">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#D8C3A5]">
          Nội thất &amp; Không gian 3D
        </p>
        <h3 className="mt-3 text-3xl font-semibold leading-snug text-white">{headline}</h3>
        <p className="mt-3 text-sm leading-relaxed text-[#E7E0D6]/85">{subtitle}</p>
      </div>

      <div className="relative z-10 space-y-2.5 border-t border-white/10 pt-5 text-xs text-[#E7E0D6]/90">
        <div className="flex items-center gap-2.5"><span className="h-1.5 w-1.5 rounded-full bg-[#B5562F]" /><span>Sắp xếp &amp; kéo thả nội thất trực tiếp trong Phòng 3D</span></div>
        <div className="flex items-center gap-2.5"><span className="h-1.5 w-1.5 rounded-full bg-[#B5562F]" /><span>Lưu trữ bản thiết kế đồng bộ MySQL</span></div>
        <div className="flex items-center gap-2.5"><span className="h-1.5 w-1.5 rounded-full bg-[#B5562F]" /><span>Bảo mật tài khoản Gmail &amp; mật khẩu mạnh</span></div>
      </div>
    </div>
  );
}

interface LoginFormProps {
  onSuccess: (token: string, user: UserProfile) => void;
  onGoRegister?: () => void;
  onGoForgot?: () => void;
}

export function LoginForm({ onSuccess, onGoRegister, onGoForgot }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!GMAIL_REGEX.test(email.trim())) {
      setError('Vui lòng đăng nhập bằng địa chỉ email có đuôi @gmail.com');
      return;
    }
    setLoading(true);
    try {
      const res = await login({ email: email.trim(), password });
      onSuccess(res.accessToken, res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đăng nhập thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-61px)] items-center justify-center bg-[#FAF7F2] px-4 py-10">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-2xl border border-[#E7E0D6] bg-white shadow-xl shadow-[#2E2620]/5 md:grid-cols-2">
        <AuthBrandPanel
          headline="Chào mừng trở lại không gian của bạn"
          subtitle="Đăng nhập bằng Gmail để tiếp tục thiết kế phòng 3D và quản lý đơn hàng nội thất."
        />

        <div className="flex flex-col justify-center p-8 sm:p-10">
          <h2 className="text-2xl font-semibold tracking-tight text-[#2E2620]">Đăng nhập</h2>
          <p className="mt-1 text-sm text-[#665B52]">Nhập thông tin tài khoản của bạn để tiếp tục.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-[#2E2620]">Email</label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D8CFC3] bg-[#FCFBF9] px-3.5 text-sm focus:border-[#B5562F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B5562F]/20"
                placeholder="tenban@gmail.com"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="block text-sm font-medium text-[#2E2620]">Mật khẩu</label>
                {onGoForgot && (
                  <button
                    type="button"
                    onClick={onGoForgot}
                    className="min-h-0 cursor-pointer text-xs font-semibold text-[#B5562F] hover:underline"
                  >
                    Quên mật khẩu?
                  </button>
                )}
              </div>
              <div className="relative mt-1.5">
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-[44px] w-full rounded-lg border border-[#D8CFC3] bg-[#FCFBF9] px-3.5 pr-12 text-sm focus:border-[#B5562F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B5562F]/20"
                  placeholder="••••••••"
                />
                <EyeToggle shown={showPass} onToggle={() => setShowPass((v) => !v)} />
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-[#A63232]/25 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-[#A63232]">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="min-h-[46px] w-full cursor-pointer rounded-lg bg-[#B5562F] text-sm font-semibold text-white transition hover:bg-[#984523] disabled:opacity-60"
            >
              {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </button>
          </form>

          {onGoRegister && (
            <p className="mt-5 text-center text-xs text-[#665B52]">
              Chưa có tài khoản?{' '}
              <button
                type="button"
                onClick={onGoRegister}
                className="min-h-0 cursor-pointer font-semibold text-[#B5562F] hover:underline"
              >
                Đăng ký ngay
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

interface RegisterFormProps {
  onSuccess: (token: string, user: UserProfile) => void;
  onGoLogin?: () => void;
}

export function RegisterForm({ onSuccess, onGoLogin }: RegisterFormProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (fullName.trim().length < 2) {
      setError('Họ và tên phải có ít nhất 2 ký tự.');
      return;
    }
    if (!GMAIL_REGEX.test(email.trim())) {
      setError('Vui lòng đăng ký bằng địa chỉ email có đuôi @gmail.com.');
      return;
    }
    if (!isStrongPassword(password)) {
      setError('Mật khẩu chưa đủ mạnh (cần ≥ 8 ký tự, chữ hoa, chữ thường, số và ký tự đặc biệt).');
      return;
    }
    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }
    if (!agreed) {
      setError('Vui lòng đồng ý với điều khoản sử dụng.');
      return;
    }

    setLoading(true);
    try {
      const res = await register({ fullName: fullName.trim(), email: email.trim(), password });
      onSuccess(res.accessToken, res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đăng ký thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-61px)] items-center justify-center bg-[#FAF7F2] px-4 py-8">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-2xl border border-[#E7E0D6] bg-white shadow-xl shadow-[#2E2620]/5 md:grid-cols-2">
        <AuthBrandPanel
          headline="Kiến tạo căn phòng mơ ước trong 3D"
          subtitle="Tạo tài khoản Gmail để lưu các bản thiết kế phòng, theo dõi đơn hàng và quản lý sản phẩm yêu thích."
        />

        <div className="flex flex-col justify-center p-8 sm:p-9">
          <h2 className="text-2xl font-semibold tracking-tight text-[#2E2620]">Đăng ký tài khoản</h2>
          <p className="mt-1 text-sm text-[#665B52]">Tạo tài khoản mới để bắt đầu thiết kế không gian sống.</p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            <div>
              <label htmlFor="register-name" className="block text-xs font-semibold text-[#2E2620]">Họ và tên</label>
              <input
                id="register-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-lg border border-[#D8CFC3] bg-[#FCFBF9] px-3.5 text-sm focus:border-[#B5562F] focus:bg-white focus:outline-none"
                placeholder="Nguyễn Văn A"
              />
            </div>

            <div>
              <label htmlFor="register-email" className="block text-xs font-semibold text-[#2E2620]">Email</label>
              <input
                id="register-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-lg border border-[#D8CFC3] bg-[#FCFBF9] px-3.5 text-sm focus:border-[#B5562F] focus:bg-white focus:outline-none"
                placeholder="tenban@gmail.com"
              />
            </div>

            <div>
              <label htmlFor="register-password" className="block text-xs font-semibold text-[#2E2620]">Mật khẩu</label>
              <div className="relative mt-1">
                <input
                  id="register-password"
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-[42px] w-full rounded-lg border border-[#D8CFC3] bg-[#FCFBF9] px-3.5 pr-12 text-sm focus:border-[#B5562F] focus:bg-white focus:outline-none"
                  placeholder="Ví dụ: Thanh@2027"
                />
                <EyeToggle shown={showPass} onToggle={() => setShowPass((v) => !v)} />
              </div>
            </div>

            <div>
              <label htmlFor="register-confirm" className="block text-xs font-semibold text-[#2E2620]">Xác nhận mật khẩu</label>
              <input
                id="register-confirm"
                type={showPass ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-lg border border-[#D8CFC3] bg-[#FCFBF9] px-3.5 text-sm focus:border-[#B5562F] focus:bg-white focus:outline-none"
                placeholder="Nhập lại mật khẩu"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs text-[#665B52]">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="h-4 w-4 accent-[#6B7559]"
              />
              <span>Tôi đồng ý với điều khoản sử dụng &amp; chính sách bảo mật.</span>
            </label>

            {error && (
              <div className="rounded-lg border border-[#A63232]/25 bg-red-50 px-3.5 py-2 text-xs font-medium text-[#A63232]">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="min-h-[46px] w-full cursor-pointer rounded-lg bg-[#B5562F] text-sm font-semibold text-white transition hover:bg-[#984523] disabled:opacity-60"
            >
              {loading ? 'Đang tạo tài khoản...' : 'Tạo tài khoản'}
            </button>
          </form>

          {onGoLogin && (
            <p className="mt-4 text-center text-xs text-[#665B52]">
              Đã có tài khoản?{' '}
              <button
                type="button"
                onClick={onGoLogin}
                className="min-h-0 cursor-pointer font-semibold text-[#B5562F] hover:underline"
              >
                Đăng nhập
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function ForgotPasswordForm({ onGoLogin }: { onGoLogin: () => void }) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRequestOtp = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    if (!GMAIL_REGEX.test(email.trim())) {
      setError('Vui lòng nhập email có đuôi @gmail.com.');
      return;
    }
    setLoading(true);
    try {
      const res = await forgotPassword(email.trim());
      setDevOtpHint(res.devOtp ?? null);
      setMessage(res.message);
      setStep(2);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không gửi được OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!/^\d{6}$/.test(otp.trim())) {
      setError('Mã OTP phải gồm đúng 6 chữ số.');
      return;
    }
    if (!isStrongPassword(newPassword)) {
      setError('Mật khẩu mới chưa đủ mạnh.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }
    setLoading(true);
    try {
      const res = await resetPassword({
        email: email.trim(),
        otp: otp.trim(),
        newPassword,
      });
      setMessage(res.message);
      setStep(3);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không đặt lại được mật khẩu');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-61px)] items-center justify-center bg-[#FAF7F2] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-[#E7E0D6] bg-white p-8 shadow-xl shadow-[#2E2620]/5">
        <h2 className="text-2xl font-semibold text-[#2E2620]">Quên mật khẩu</h2>
        <p className="mt-1 text-xs text-[#665B52]">
          {step === 1 && 'Nhập địa chỉ @gmail.com đã đăng ký để nhận mã OTP 6 số.'}
          {step === 2 && 'Nhập mã OTP 6 số và đặt mật khẩu mới đủ mạnh.'}
          {step === 3 && 'Hoàn tất khôi phục mật khẩu.'}
        </p>

        {step === 1 && (
          <form onSubmit={handleRequestOtp} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#2E2620]">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tenban@gmail.com"
                className="mt-1 min-h-[44px] w-full rounded-lg border border-[#D8CFC3] px-3.5 text-sm focus:border-[#B5562F] focus:outline-none"
              />
            </div>
            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-[#A63232]">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="min-h-[46px] w-full cursor-pointer rounded-lg bg-[#B5562F] text-sm font-semibold text-white hover:bg-[#984523] disabled:opacity-60"
            >
              {loading ? 'Đang gửi OTP...' : 'Gửi mã OTP'}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleReset} className="mt-5 space-y-4">
            {devOtpHint && (
              <div className="rounded-lg border border-[#6B7559]/40 bg-[#6B7559]/10 px-3 py-2 text-xs text-[#2E2620]">
                Mã OTP (môi trường dev): <strong className="font-mono text-sm">{devOtpHint}</strong>
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-[#2E2620]">Mã OTP (6 số)</label>
              <input
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                className="mt-1 min-h-[44px] w-full rounded-lg border border-[#D8CFC3] px-3.5 font-mono text-sm tracking-widest focus:border-[#B5562F] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2E2620]">Mật khẩu mới</label>
              <div className="relative mt-1">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="min-h-[44px] w-full rounded-lg border border-[#D8CFC3] px-3.5 pr-12 text-sm focus:border-[#B5562F] focus:outline-none"
                />
                <EyeToggle shown={showPass} onToggle={() => setShowPass((v) => !v)} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2E2620]">Xác nhận mật khẩu mới</label>
              <input
                type={showPass ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-[#D8CFC3] px-3.5 text-sm focus:border-[#B5562F] focus:outline-none"
              />
            </div>
            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-[#A63232]">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="min-h-[46px] w-full cursor-pointer rounded-lg bg-[#6B7559] text-sm font-semibold text-white hover:bg-[#586148] disabled:opacity-60"
            >
              {loading ? 'Đang cập nhật...' : 'Đặt lại mật khẩu'}
            </button>
          </form>
        )}

        {step === 3 && (
          <div className="mt-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#6B7559]/15 text-xl text-[#6B7559]">
              ✓
            </div>
            <p className="mt-3 text-sm font-medium text-[#2E2620]">{message}</p>
            <button
              type="button"
              onClick={onGoLogin}
              className="mt-5 min-h-[44px] w-full cursor-pointer rounded-lg bg-[#B5562F] text-sm font-semibold text-white"
            >
              Quay lại đăng nhập
            </button>
          </div>
        )}

        {step < 3 && (
          <p className="mt-5 text-center text-xs">
            <button type="button" onClick={onGoLogin} className="min-h-0 cursor-pointer font-semibold text-[#665B52] hover:text-[#B5562F]">
              ← Quay lại đăng nhập
            </button>
          </p>
        )}
      </div>
    </div>
  );
}

interface ProfilePanelProps {
  user: UserProfile;
  onUserUpdated: (user: UserProfile) => void;
  onLogout: () => void;
}

export function ProfilePanel({ user, onUserUpdated, onLogout }: ProfilePanelProps) {
  const [fullName, setFullName] = useState(user.fullName);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setFullName(user.fullName);
  }, [user.fullName]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const updated = await updateMe(fullName);
      onUserUpdated(updated);
      setMessage('Đã cập nhật hồ sơ thành công.');
    } catch (err) {
      setMessage(err instanceof Error ? `Lỗi: ${err.message}` : 'Cập nhật thất bại');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto mt-10 max-w-lg rounded-xl border border-[#E7E0D6] bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-[#2E2620]">Hồ sơ cá nhân</h2>
          <p className="text-sm text-[#665B52]">{user.email}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${ROLE_BADGE_STYLES[user.role]}`}>
          {ROLE_LABELS[user.role]} ({user.role})
        </span>
      </div>

      <form onSubmit={handleSave} className="mt-5 space-y-4">
        <div>
          <label className="block text-sm font-medium text-[#2E2620]">Họ và tên</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="mt-1 min-h-[42px] w-full rounded-lg border border-[#D8CFC3] px-3 text-sm focus:border-[#B5562F] focus:outline-none"
          />
        </div>
        {message && (
          <p className={`text-xs font-medium ${message.startsWith('Lỗi:') ? 'text-[#A63232]' : 'text-[#6B7559]'}`}>
            {message}
          </p>
        )}
        <div className="flex items-center justify-between pt-2">
          <button type="submit" disabled={saving} className="min-h-[40px] cursor-pointer rounded-lg bg-[#B5562F] px-4 text-sm font-medium text-white hover:bg-[#984523] disabled:opacity-50">
            {saving ? 'Đang lưu...' : 'Lưu hồ sơ'}
          </button>
          <button type="button" onClick={onLogout} className="min-h-[40px] cursor-pointer rounded-lg border border-[#D8CFC3] px-4 text-sm font-medium text-[#2E2620] hover:bg-[#FAF7F2]">
            Đăng xuất
          </button>
        </div>
      </form>
    </div>
  );
}

interface UserManagementPanelProps {
  currentUser: UserProfile;
}

export function UserManagementPanel({ currentUser }: UserManagementPanelProps) {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | Role>('ALL');

  useEffect(() => {
    setLoading(true);
    listUsers()
      .then((data) => {
        setUsers(data);
        setStatusMessage(null);
      })
      .catch((err) => {
        setStatusMessage(err instanceof Error ? err.message : 'Không tải được danh sách người dùng');
      })
      .finally(() => setLoading(false));
  }, []);

  const handleRoleChange = async (targetUser: UserProfile, nextRole: Role) => {
    setStatusMessage('Đang cập nhật quyền...');
    try {
      const updated = await updateUserRole(targetUser.id, nextRole);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      setStatusMessage(`Đã đổi quyền của ${updated.email} thành ${updated.role}.`);
    } catch (err) {
      setStatusMessage(err instanceof Error ? `Bị chặn: ${err.message}` : 'Không thể đổi quyền');
    }
  };

  const filtered = users.filter((u) => {
    const q = search.trim().toLowerCase();
    const matchQ = !q || u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    const matchRole = roleFilter === 'ALL' || u.role === roleFilter;
    return matchQ && matchRole;
  });

  return (
    <div className="rounded-xl border border-[#E7E0D6] bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#2E2620]">Quản lý tài khoản</h2>
          <p className="text-xs text-[#665B52]">Danh sách đồng bộ trực tiếp từ MySQL. Chỉ `ADMIN` có quyền đổi vai trò.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm tên hoặc email..."
            className="min-h-[36px] rounded-lg border border-[#D8CFC3] px-3 text-xs focus:border-[#B5562F] focus:outline-none"
          />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as 'ALL' | Role)}
            className="min-h-[36px] rounded-lg border border-[#D8CFC3] px-2.5 text-xs focus:border-[#B5562F] focus:outline-none"
          >
            <option value="ALL">Tất cả vai trò</option>
            <option value="CUSTOMER">CUSTOMER</option>
            <option value="ADMIN">ADMIN</option>
          </select>
        </div>
      </div>

      {statusMessage && (
        <div className={`mt-4 rounded-lg px-3 py-2 text-xs font-medium ${statusMessage.startsWith('Bị chặn:') ? 'bg-red-50 text-[#A63232]' : 'bg-[#FAF7F2] text-[#2E2620]'}`}>
          {statusMessage}
        </div>
      )}

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#E7E0D6] text-xs uppercase text-[#665B52]">
              <th className="py-2 pr-4">ID</th>
              <th className="py-2 pr-4">Họ tên</th>
              <th className="py-2 pr-4">Email</th>
              <th className="py-2 pr-4">Vai trò</th>
              <th className="py-2">Đổi quyền</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="py-6 text-center text-[#665B52]">Đang tải danh sách...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={5} className="py-6 text-center text-[#665B52]">Không tìm thấy tài khoản phù hợp.</td></tr>
            ) : (
              filtered.map((u) => {
                const isSelf = u.id === currentUser.id;
                return (
                  <tr key={u.id} className="border-b border-[#F2ECE3]">
                    <td className="py-2.5 pr-4 font-mono text-xs text-[#665B52]">{u.id}</td>
                    <td className="py-2.5 pr-4 font-medium text-[#2E2620]">{u.fullName}</td>
                    <td className="py-2.5 pr-4 text-[#665B52]">{u.email}</td>
                    <td className="py-2.5 pr-4">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${ROLE_BADGE_STYLES[u.role]}`}>{u.role}</span>
                    </td>
                    <td className="py-2.5">
                      <select
                        disabled={isSelf}
                        value={u.role}
                        onChange={(e) => handleRoleChange(u, e.target.value as Role)}
                        className="rounded-md border border-[#D8CFC3] px-2 py-1 text-xs disabled:opacity-50"
                      >
                        <option value="CUSTOMER">CUSTOMER</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
