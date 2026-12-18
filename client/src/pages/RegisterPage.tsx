import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, QrCode, ShieldCheck, User as UserIcon } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { authService, OtpRequestResponse } from '../services/authService';
import { SeoHead } from '../components/common/SeoHead';
import { AuthSplitShell } from '../components/auth/AuthSplitShell';
import { OtpCodeInput } from '../components/auth/OtpCodeInput';

export const RegisterPage: React.FC = () => {
  const { user, verifyRegisterOtp, loginWithGoogle } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [otpSent, setOtpSent] = useState(false);
  const [infoMessage, setInfoMessage] = useState('');
  const [devPreview, setDevPreview] = useState<OtpRequestResponse['devPreview']>();
  const [resendCooldown, setResendCooldown] = useState(0);
  const [error, setError] = useState('');
  const [sendingOtp, setSendingOtp] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      navigate(user.role === 'ADMIN' ? '/admin' : '/', { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendCooldown]);

  const handleSendOtp = async () => {
    setError('');

    if (name.trim().length < 2) {
      setError('Vui lòng nhập họ tên tối thiểu 2 ký tự trước khi gửi mã OTP');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Vui lòng nhập địa chỉ email hợp lệ');
      return;
    }

    setSendingOtp(true);
    try {
      const res = await authService.requestRegisterOtp(
        name.trim(),
        email.trim(),
        password.length >= 6 ? password : undefined
      );
      setOtpSent(true);
      setInfoMessage(res.message);
      setDevPreview(res.devPreview);
      setResendCooldown(60);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Không thể gửi mã OTP tới email, vui lòng thử lại';
      setError(msg);
    } finally {
      setSendingOtp(false);
    }
  };

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Họ và tên tối thiểu 2 ký tự');
      return;
    }
    if (!otpSent) {
      setError('Vui lòng nhấn "Gửi mã OTP" để nhận mã xác thực qua email trước khi tạo tài khoản');
      return;
    }
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setError('Vui lòng nhập đủ mã OTP 6 chữ số từ email');
      return;
    }
    if (password.length < 6) {
      setError('Mật khẩu tối thiểu 6 ký tự');
      return;
    }
    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp');
      return;
    }
    if (!agreedTerms) {
      setError('Vui lòng đồng ý với Chính sách bảo mật & Điều khoản sử dụng của Kodexi');
      return;
    }

    setSubmitting(true);
    try {
      const created = await verifyRegisterOtp(
        email.trim(),
        otpCode.trim(),
        password,
        name.trim()
      );
      navigate(created.role === 'ADMIN' ? '/admin' : '/', { replace: true });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Mã OTP không hợp lệ hoặc đã hết hạn';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credential?: string) => {
    if (!credential) {
      setError('Không nhận được token từ Google');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const loggedUser = await loginWithGoogle(credential);
      navigate(loggedUser.role === 'ADMIN' ? '/admin' : '/', { replace: true });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Đăng ký với Google thất bại';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Đăng ký tài khoản — Kodexi"
        description="Tạo tài khoản Kodexi miễn phí với xác nhận OTP qua email."
        path="/register"
      />
      <AuthSplitShell
        activeTab="register"
        badge="TÀI KHOẢN MIỄN PHÍ · XÁC THỰC OTP EMAIL"
        titlePrefix="Gia nhập nền tảng dành riêng cho"
        titleAccent="Developer Việt."
        subtitle="Tạo tài khoản miễn phí để tải Source Code thực chiến, chơi thử & tải Game Studio, đồng bộ hóa đơn VietQR và dùng 20 Web Tools không giới hạn."
        features={[
          {
            icon: <QrCode className="h-4 w-4" />,
            title: 'Thanh toán VietQR minh bạch',
            description:
              'Xác thực giao dịch nhanh chóng, cấp quyền tải Source Code và Game Asset rõ ràng.',
            tone: 'gold',
          },
          {
            icon: <ShieldCheck className="h-4 w-4" />,
            title: '20 Web Tools 100% Client-Side 0đ',
            description:
              'Dữ liệu JWT, JSON, QR và nén ảnh chỉ xử lý cục bộ trong RAM trình duyệt của bạn.',
            tone: 'emerald',
          },
        ]}
        stats={[
          { value: '20+', label: 'Web Tools 0đ', tone: 'gold' },
          { value: 'OTP 6 số', label: 'Xác thực Email', tone: 'emerald' },
        ]}
      >
        {/* Card Header */}
        <div className="flex items-center gap-3">
          <img
            src="/logo.png"
            alt="Kodexi"
            className="h-10 w-10 object-contain drop-shadow-[0_2px_10px_rgba(212,175,55,0.35)] shrink-0"
          />
          <div>
            <p className="text-[11px] font-mono uppercase tracking-wider">
              <span className="text-amber-700 dark:text-[#D4AF37]">/register</span>
              <span className="text-zinc-400 mx-1.5">·</span>
              <span className="text-emerald-700 dark:text-emerald-400">Miễn phí 0đ</span>
            </p>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold leading-tight text-zinc-900 dark:text-[#F5F2EA]">
              Tạo tài khoản Kodexi
            </h2>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-600 dark:text-red-400">
            {error}
          </div>
        )}

        <div className="flex justify-center">
          <GoogleLogin
            onSuccess={(res) => handleGoogleSuccess(res.credential)}
            onError={() => setError('Đăng ký bằng Google bị hủy hoặc thất bại')}
            theme={theme === 'dark' ? 'filled_black' : 'outline'}
            size="large"
            width="370"
            text="signup_with"
            shape="rectangular"
          />
        </div>

        <div className="relative flex items-center py-0.5">
          <div className="flex-grow border-t border-zinc-200 dark:border-white/[0.08]" />
          <span className="mx-3 shrink text-[11px] font-mono text-zinc-400">
            hoặc đăng ký bằng Email
          </span>
          <div className="flex-grow border-t border-zinc-200 dark:border-white/[0.08]" />
        </div>

        <form onSubmit={handleCreateAccount} className="space-y-3.5">
          <div>
            <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1.5">
              Họ và tên
            </label>
            <div className="relative">
              <UserIcon className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nguyễn Văn A"
                className="w-full rounded-xl border border-zinc-200 dark:border-white/[0.1] bg-zinc-50/70 dark:bg-[#0B0B11] pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-amber-600 dark:focus:border-[#D4AF37]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1.5">Email</label>
            <div className="flex items-stretch gap-2">
              <div className="relative flex-1">
                <Mail className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (otpSent) setOtpSent(false);
                  }}
                  placeholder="developer@kodexi.dev"
                  className="w-full rounded-xl border border-zinc-200 dark:border-white/[0.1] bg-zinc-50/70 dark:bg-[#0B0B11] pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-amber-600 dark:focus:border-[#D4AF37]"
                />
              </div>
              <button
                type="button"
                disabled={sendingOtp || resendCooldown > 0}
                onClick={handleSendOtp}
                className="shrink-0 rounded-xl border border-amber-600/40 dark:border-[#D4AF37]/40 bg-amber-500/10 dark:bg-[#D4AF37]/15 px-3 py-2 text-xs font-semibold text-amber-800 dark:text-[#F3E5AB] hover:bg-amber-500/20 dark:hover:bg-[#D4AF37]/25 transition-colors disabled:opacity-50"
              >
                {sendingOtp
                  ? 'Đang gửi...'
                  : resendCooldown > 0
                    ? `Gửi lại (${resendCooldown}s)`
                    : otpSent
                      ? 'Gửi lại OTP'
                      : 'Gửi mã OTP'}
              </button>
            </div>
          </div>

          {otpSent && infoMessage && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-700 dark:text-emerald-300">
              {infoMessage}
            </div>
          )}

          {devPreview && (
            <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 space-y-1.5 text-xs">
              <p className="font-semibold text-amber-800 dark:text-[#F3E5AB]">
                Chế độ Dev (chưa cấu hình SMTP):
              </p>
              <div className="flex items-center justify-between gap-2 rounded-lg bg-black/15 dark:bg-black/30 px-2.5 py-1.5 font-mono">
                <span>
                  OTP:{' '}
                  <strong className="text-amber-800 dark:text-[#F3E5AB]">{devPreview.code}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setOtpCode(devPreview.code)}
                  className="text-[11px] font-sans font-medium text-amber-700 dark:text-[#D4AF37] hover:underline"
                >
                  Điền nhanh
                </button>
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-600 dark:text-zinc-400">Mã OTP xác nhận</span>
              <span className="text-[11px] font-mono text-zinc-500">6 chữ số từ Gmail</span>
            </div>
            <OtpCodeInput value={otpCode} onChange={setOtpCode} disabled={submitting} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1.5">
                Mật khẩu
              </label>
              <div className="relative">
                <Lock className="h-3.5 w-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-zinc-200 dark:border-white/[0.1] bg-zinc-50/70 dark:bg-[#0B0B11] pl-8 pr-8 py-2 text-sm focus:outline-none focus:border-amber-600 dark:focus:border-[#D4AF37]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Hiện/ẩn mật khẩu"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                >
                  {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1.5">
                Xác nhận mật khẩu
              </label>
              <div className="relative">
                <Lock className="h-3.5 w-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-zinc-200 dark:border-white/[0.1] bg-zinc-50/70 dark:bg-[#0B0B11] pl-8 pr-8 py-2 text-sm focus:outline-none focus:border-amber-600 dark:focus:border-[#D4AF37]"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label="Hiện/ẩn mật khẩu xác nhận"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                >
                  {showConfirm ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
          </div>

          <label className="flex items-start gap-2 text-[11px] text-zinc-600 dark:text-zinc-400 cursor-pointer select-none pt-0.5">
            <input
              type="checkbox"
              checked={agreedTerms}
              onChange={(e) => setAgreedTerms(e.target.checked)}
              className="mt-0.5 h-3.5 w-3.5 rounded border-zinc-300 dark:border-zinc-700 accent-[#D4AF37]"
            />
            <span>
              Tôi đồng ý với{' '}
              <Link to="/privacy" className="underline hover:text-amber-700 dark:hover:text-[#F3E5AB]">
                Điều khoản sử dụng &amp; Chính sách bảo mật
              </Link>{' '}
              của Kodexi.
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="gold-btn w-full rounded-xl py-2.5 text-sm font-semibold disabled:opacity-50"
          >
            {submitting ? 'Đang xác nhận & tạo tài khoản...' : 'Tạo tài khoản & Xác thực OTP'}
          </button>
        </form>

        <div className="pt-3 border-t border-zinc-200/80 dark:border-white/[0.08] text-center text-xs text-zinc-500 dark:text-zinc-400">
          Đã có tài khoản?{' '}
          <Link
            to="/login"
            className="font-semibold text-amber-700 dark:text-[#F3E5AB] hover:underline"
          >
            Đăng nhập →
          </Link>
        </div>
      </AuthSplitShell>
    </>
  );
};
