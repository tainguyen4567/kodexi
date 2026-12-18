import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  MailCheck,
  ShieldCheck,
} from 'lucide-react';
import { authService, OtpRequestResponse } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import { SeoHead } from '../components/common/SeoHead';
import { AuthSplitShell } from '../components/auth/AuthSplitShell';
import { OtpCodeInput } from '../components/auth/OtpCodeInput';

export const ForgotPasswordPage: React.FC = () => {
  const { applyAuthSession } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<'request' | 'verify' | 'done'>('request');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [infoMessage, setInfoMessage] = useState('');
  const [devPreview, setDevPreview] = useState<OtpRequestResponse['devPreview']>();
  const [resendCooldown, setResendCooldown] = useState(0);
  const [expirySeconds, setExpirySeconds] = useState(15 * 60);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendCooldown]);

  useEffect(() => {
    if (step !== 'verify' || expirySeconds <= 0) return;
    const timer = window.setTimeout(() => setExpirySeconds((prev) => prev - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [step, expirySeconds]);

  const formatCountdown = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const sendRecoveryOtp = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await authService.forgotPassword(email.trim());
      setInfoMessage(res.message);
      setDevPreview(res.devPreview);
      setStep('verify');
      setResendCooldown(60);
      setExpirySeconds(15 * 60);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Không thể gửi yêu cầu khôi phục, vui lòng thử lại';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendRecoveryOtp();
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!/^\d{6}$/.test(code.trim())) {
      setError('Mã OTP phải gồm đúng 6 chữ số');
      return;
    }
    if (password.length < 6) {
      setError('Mật khẩu mới tối thiểu 6 ký tự');
      return;
    }
    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp');
      return;
    }

    setLoading(true);
    try {
      const res = await authService.resetPassword({
        email: email.trim(),
        code: code.trim(),
        password,
      });
      applyAuthSession(res.token, res.user);
      setStep('done');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Không thể đặt lại mật khẩu, vui lòng kiểm tra mã OTP';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const isVerifyStep = step === 'verify';

  return (
    <>
      <SeoHead
        title="Quên tài khoản & Khôi phục mật khẩu — Kodexi"
        description="Nhận mã OTP qua email để khôi phục tài khoản Kodexi và đặt lại mật khẩu mới."
        path="/forgot-password"
      />
      <AuthSplitShell
        activeTab={isVerifyStep ? 'verify' : 'forgot'}
        badge={isVerifyStep ? 'XÁC THỰC 2 LỚP · MÃ 6 CHỮ SỐ' : 'BẢO MẬT ĐA LỚP · OTP 15 PHÚT'}
        titlePrefix={isVerifyStep ? 'Xác minh danh tính qua' : 'Khôi phục quyền truy cập'}
        titleAccent={isVerifyStep ? 'Gmail OTP.' : 'an toàn tuyệt đối.'}
        subtitle={
          isVerifyStep
            ? 'Mã xác thực dùng một lần đã được gửi tới hộp thư của bạn để bảo vệ tài khoản, đơn hàng và quyền tải Source Code.'
            : 'Toàn bộ lịch sử Source Code, Game Store và đơn hàng VietQR của bạn luôn được bảo vệ nguyên vẹn trong quá trình đặt lại mật khẩu.'
        }
        features={
          isVerifyStep
            ? [
                {
                  icon: <Clock className="h-4 w-4" />,
                  title: `Hiệu lực nghiêm ngặt ${formatCountdown(expirySeconds)}`,
                  description:
                    'Mã OTP chỉ dùng một lần, tối đa 5 lần thử và tự động vô hiệu hóa sau khi đổi mật khẩu.',
                  tone: 'gold',
                },
                {
                  icon: <MailCheck className="h-4 w-4" />,
                  title: 'Gửi trực tiếp tới hộp thư Gmail',
                  description:
                    'Nếu chưa thấy trong Hộp thư đến, hãy kiểm tra mục Quảng cáo hoặc Spam trong Gmail.',
                  tone: 'emerald',
                },
              ]
            : [
                {
                  icon: <ShieldCheck className="h-4 w-4" />,
                  title: 'Mã OTP mã hóa dùng một lần',
                  description:
                    'Mã khôi phục 6 số tự động hết hạn sau 15 phút và vô hiệu hóa ngay khi mật khẩu mới được xác nhận.',
                  tone: 'gold',
                },
                {
                  icon: <Mail className="h-4 w-4" />,
                  title: 'Hỗ trợ tài khoản Google & Email',
                  description:
                    'Nếu bạn từng đăng nhập bằng Google, bạn có thể đăng nhập lại trực tiếp bằng Google hoặc dùng OTP đặt mật khẩu mới.',
                  tone: 'emerald',
                },
              ]
        }
        stats={
          isVerifyStep
            ? [
                { value: '6 số', label: 'Mã dùng 1 lần', tone: 'gold' },
                { value: '15 phút', label: 'Thời hạn hiệu lực', tone: 'emerald' },
              ]
            : [
                { value: '15 phút', label: 'Hiệu lực OTP', tone: 'gold' },
                { value: 'SHA-256', label: 'Mã hóa xác thực', tone: 'emerald' },
              ]
        }
      >
        {/* Card Header */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-600/35 dark:border-[#D4AF37]/35 bg-amber-500/10 dark:bg-[#D4AF37]/15 text-amber-700 dark:text-[#F3E5AB]">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-mono text-amber-700 dark:text-[#D4AF37]">
              {isVerifyStep ? '/verify-otp' : '/forgot-password'}
            </p>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold leading-tight text-zinc-900 dark:text-[#F5F2EA]">
              {step === 'done'
                ? 'Khôi phục thành công'
                : isVerifyStep
                  ? 'Nhập mã xác thực OTP'
                  : 'Khôi phục mật khẩu'}
            </h2>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-600 dark:text-red-400">
            {error}
          </div>
        )}

        {step === 'request' && (
          <>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Nhập địa chỉ email đã đăng ký với Kodexi. Chúng tôi sẽ gửi mã OTP gồm 6 chữ số có hiệu
              lực trong 15 phút để bạn đặt lại mật khẩu.
            </p>

            <form onSubmit={handleRequestCode} className="space-y-4">
              <div>
                <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1.5">
                  Email tài khoản
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="developer@kodexi.dev"
                    className="w-full rounded-xl border border-zinc-200 dark:border-white/[0.1] bg-zinc-50/70 dark:bg-[#0B0B11] pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:border-amber-600 dark:focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="gold-btn w-full rounded-xl py-2.5 text-sm font-semibold disabled:opacity-50"
              >
                {loading ? 'Đang gửi mã OTP...' : 'Gửi mã OTP khôi phục'}
              </button>
            </form>
          </>
        )}

        {step === 'verify' && (
          <div className="space-y-4">
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {infoMessage || `Chúng tôi đã gửi mã gồm 6 chữ số tới ${email.trim()}.`}
            </p>

            {devPreview && (
              <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 space-y-1.5 text-xs">
                <p className="font-semibold text-amber-800 dark:text-[#F3E5AB]">
                  Chế độ Dev (chưa cấu hình SMTP):
                </p>
                <p className="text-zinc-600 dark:text-zinc-300">{devPreview.note}</p>
                <div className="flex items-center justify-between gap-2 rounded-lg bg-black/15 dark:bg-black/30 px-2.5 py-1.5 font-mono">
                  <span>
                    OTP:{' '}
                    <strong className="text-amber-800 dark:text-[#F3E5AB]">{devPreview.code}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setCode(devPreview.code)}
                    className="text-[11px] font-sans font-medium text-amber-700 dark:text-[#D4AF37] hover:underline"
                  >
                    Điền mã nhanh
                  </button>
                </div>
              </div>
            )}

            <form onSubmit={handleReset} className="space-y-3.5">
              <div className="space-y-1.5">
                <label className="block text-xs text-zinc-600 dark:text-zinc-400">
                  Mã xác thực 6 chữ số
                </label>
                <OtpCodeInput value={code} onChange={setCode} disabled={loading} />
              </div>

              <div className="flex items-center justify-between text-xs pt-0.5">
                <span className="inline-flex items-center gap-1.5 text-zinc-500 font-mono">
                  <Clock className="h-3.5 w-3.5 text-amber-700 dark:text-[#D4AF37]" />
                  Hết hạn sau{' '}
                  <strong className="text-zinc-800 dark:text-zinc-200">
                    {formatCountdown(expirySeconds)}
                  </strong>
                </span>
                <button
                  type="button"
                  disabled={loading || resendCooldown > 0}
                  onClick={sendRecoveryOtp}
                  className="font-medium text-amber-700 dark:text-[#D4AF37] hover:underline disabled:opacity-50"
                >
                  {resendCooldown > 0 ? `Gửi lại (${resendCooldown}s)` : 'Gửi lại mã mới'}
                </button>
              </div>

              <div>
                <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1.5">
                  Mật khẩu mới
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-zinc-200 dark:border-white/[0.1] bg-zinc-50/70 dark:bg-[#0B0B11] pl-9 pr-9 py-2 text-sm focus:outline-none focus:border-amber-600 dark:focus:border-[#D4AF37]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label="Hiện/ẩn mật khẩu"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1.5">
                  Xác nhận mật khẩu mới
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-zinc-200 dark:border-white/[0.1] bg-zinc-50/70 dark:bg-[#0B0B11] pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-amber-600 dark:focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="gold-btn w-full rounded-xl py-2.5 text-sm font-semibold disabled:opacity-50"
              >
                {loading ? 'Đang cập nhật...' : 'Xác nhận OTP & Đặt lại mật khẩu'}
              </button>
            </form>
          </div>
        )}

        {step === 'done' && (
          <div className="space-y-4 text-center py-2">
            <CheckCircle2 className="h-11 w-11 text-emerald-500 mx-auto" />
            <div className="space-y-1">
              <p className="text-sm font-semibold">Đặt lại mật khẩu thành công!</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Tài khoản của bạn đã được cập nhật và tự động đăng nhập vào Kodexi.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/', { replace: true })}
              className="gold-btn w-full rounded-xl py-2.5 text-sm font-semibold"
            >
              Về trang chủ
            </button>
          </div>
        )}

        <div className="pt-3 border-t border-zinc-200/80 dark:border-white/[0.08] flex items-center justify-between text-xs text-zinc-500">
          {isVerifyStep ? (
            <button
              type="button"
              onClick={() => {
                setStep('request');
                setCode('');
                setError('');
              }}
              className="font-medium text-amber-700 dark:text-[#D4AF37] hover:underline"
            >
              ← Đổi email khác
            </button>
          ) : (
            <Link
              to="/login"
              className="font-medium text-amber-700 dark:text-[#D4AF37] hover:underline"
            >
              ← Quay lại Đăng nhập
            </Link>
          )}
          <Link to="/register" className="hover:text-zinc-900 dark:hover:text-white transition-colors">
            Tạo tài khoản mới
          </Link>
        </div>
      </AuthSplitShell>
    </>
  );
};
