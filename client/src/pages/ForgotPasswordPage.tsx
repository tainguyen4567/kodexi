import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, KeyRound, Mail } from 'lucide-react';
import { authService, OtpRequestResponse } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import { SeoHead } from '../components/common/SeoHead';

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
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendCooldown]);

  const sendRecoveryOtp = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await authService.forgotPassword(email.trim());
      setInfoMessage(res.message);
      setDevPreview(res.devPreview);
      setStep('verify');
      setResendCooldown(60);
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

  return (
    <div className="max-w-md mx-auto mt-10">
      <SeoHead
        title="Quên tài khoản & Khôi phục mật khẩu — Kodexi"
        description="Nhận mã OTP qua email để khôi phục tài khoản Kodexi và đặt lại mật khẩu mới."
        path="/forgot-password"
      />
      <div className="bento-card p-6 space-y-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-amber-700 dark:text-[#D4AF37]" />
            <h1 className="text-lg font-semibold">Khôi phục tài khoản &amp; Mật khẩu</h1>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Nhập email tài khoản để nhận mã OTP 6 chữ số qua email.
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-500 dark:text-red-400">
            {error}
          </div>
        )}

        {step === 'request' && (
          <>
            <div className="rounded-xl border border-amber-600/25 dark:border-[#D4AF37]/25 bg-amber-500/5 dark:bg-[#D4AF37]/5 p-3 text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              <strong className="text-amber-800 dark:text-[#F3E5AB]">Mẹo khi quên tài khoản:</strong>{' '}
              Nếu bạn từng đăng nhập bằng Google, bạn có thể nhấn{' '}
              <Link to="/login" className="underline font-medium">
                Tiếp tục với Google
              </Link>{' '}
              hoặc nhập địa chỉ email bên dưới để nhận OTP đặt lại mật khẩu mới.
            </div>

            <form onSubmit={handleRequestCode} className="space-y-4">
              <div>
                <label className="block text-xs text-zinc-500 mb-1">Email tài khoản</label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-amber-600 dark:focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="gold-btn w-full rounded-lg py-2.5 text-sm font-semibold disabled:opacity-50"
              >
                {loading ? 'Đang gửi mã OTP...' : 'Gửi mã OTP qua Email'}
              </button>
            </form>
          </>
        )}

        {step === 'verify' && (
          <div className="space-y-4">
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 text-xs text-emerald-700 dark:text-emerald-300">
              {infoMessage}
            </div>

            {devPreview && (
              <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 space-y-2 text-xs">
                <p className="font-semibold text-amber-800 dark:text-[#F3E5AB]">
                  Chế độ Dev (chưa cấu hình SMTP):
                </p>
                <p className="text-zinc-600 dark:text-zinc-300">{devPreview.note}</p>
                <div className="flex items-center justify-between gap-2 rounded-lg bg-black/20 px-3 py-2 font-mono">
                  <span>
                    Mã OTP:{' '}
                    <strong className="text-amber-700 dark:text-[#F3E5AB]">
                      {devPreview.code}
                    </strong>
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
              <div>
                <label className="block text-xs text-zinc-500 mb-1">Mã OTP 6 chữ số</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="123456"
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-center text-base font-mono tracking-[0.35em] focus:outline-none focus:border-amber-600 dark:focus:border-[#D4AF37]"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-500 mb-1">Mật khẩu mới</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 pr-9 text-sm focus:outline-none focus:border-amber-600 dark:focus:border-[#D4AF37]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label="Hiện/ẩn mật khẩu"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs text-zinc-500 mb-1">Xác nhận mật khẩu mới</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-amber-600 dark:focus:border-[#D4AF37]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="gold-btn w-full rounded-lg py-2.5 text-sm font-semibold disabled:opacity-50"
              >
                {loading ? 'Đang cập nhật...' : 'Xác nhận OTP & Đặt lại mật khẩu'}
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setStep('request');
                    setCode('');
                    setError('');
                  }}
                  className="text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                >
                  ← Đổi email khác
                </button>
                <button
                  type="button"
                  disabled={loading || resendCooldown > 0}
                  onClick={sendRecoveryOtp}
                  className="text-amber-700 dark:text-[#D4AF37] hover:underline disabled:opacity-50"
                >
                  {resendCooldown > 0 ? `Gửi lại (${resendCooldown}s)` : 'Gửi lại mã OTP'}
                </button>
              </div>
            </form>
          </div>
        )}

        {step === 'done' && (
          <div className="space-y-4 text-center py-2">
            <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto" />
            <div className="space-y-1">
              <p className="text-sm font-semibold">Đặt lại mật khẩu thành công!</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Tài khoản của bạn đã được cập nhật và tự động đăng nhập.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/', { replace: true })}
              className="gold-btn w-full rounded-lg py-2.5 text-sm font-semibold"
            >
              Về trang chủ
            </button>
          </div>
        )}

        <div className="pt-2 border-t border-zinc-200/80 dark:border-zinc-800/80 flex items-center justify-between text-xs text-zinc-500">
          <Link to="/login" className="inline-flex items-center gap-1 hover:text-zinc-900 dark:hover:text-white">
            <ArrowLeft className="h-3.5 w-3.5" />
            Quay lại đăng nhập
          </Link>
          <Link to="/register" className="font-medium text-amber-700 dark:text-[#D4AF37] hover:underline">
            Đăng ký mới
          </Link>
        </div>
      </div>
    </div>
  );
};
