import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, MailCheck, ShieldCheck, UserPlus } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { authService, OtpRequestResponse } from '../services/authService';
import { SeoHead } from '../components/common/SeoHead';

export const RegisterPage: React.FC = () => {
  const { user, verifyRegisterOtp, loginWithGoogle } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();

  const [step, setStep] = useState<'form' | 'otp'>('form');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [infoMessage, setInfoMessage] = useState('');
  const [devPreview, setDevPreview] = useState<OtpRequestResponse['devPreview']>();
  const [resendCooldown, setResendCooldown] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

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

  const sendOtpRequest = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await authService.requestRegisterOtp(name.trim(), email.trim(), password);
      setInfoMessage(res.message);
      setDevPreview(res.devPreview);
      setStep('otp');
      setResendCooldown(60);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Không thể gửi mã OTP, vui lòng thử lại';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Họ tên phải có ít nhất 2 ký tự');
      return;
    }
    if (password.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }
    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp');
      return;
    }

    await sendOtpRequest();
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!/^\d{6}$/.test(otpCode.trim())) {
      setError('Mã OTP phải gồm đúng 6 chữ số');
      return;
    }

    setLoading(true);
    try {
      const created = await verifyRegisterOtp(email.trim(), otpCode.trim());
      navigate(created.role === 'ADMIN' ? '/admin' : '/', { replace: true });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Mã OTP không hợp lệ hoặc đã hết hạn';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credential?: string) => {
    if (!credential) {
      setError('Không nhận được token từ Google');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const loggedUser = await loginWithGoogle(credential);
      navigate(loggedUser.role === 'ADMIN' ? '/admin' : '/', { replace: true });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Đăng ký với Google thất bại';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto mt-10">
      <SeoHead
        title="Đăng ký tài khoản — Kodexi"
        description="Tạo tài khoản Kodexi miễn phí với xác nhận OTP qua email."
        path="/register"
      />
      <div className="bento-card p-6 space-y-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            {step === 'otp' ? (
              <MailCheck className="h-5 w-5 text-amber-700 dark:text-[#D4AF37]" />
            ) : (
              <UserPlus className="h-5 w-5 text-amber-700 dark:text-[#D4AF37]" />
            )}
            <h1 className="text-lg font-semibold">
              {step === 'otp' ? 'Xác nhận OTP Email' : 'Đăng ký tài khoản'}
            </h1>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {step === 'otp'
              ? `Nhập mã OTP 6 chữ số đã gửi tới ${email.trim()}`
              : 'Tạo tài khoản thành viên Kodexi với xác thực OTP qua email.'}
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-500 dark:text-red-400">
            {error}
          </div>
        )}

        {step === 'form' ? (
          <>
            <div className="flex justify-center">
              <GoogleLogin
                onSuccess={(res) => handleGoogleSuccess(res.credential)}
                onError={() => setError('Đăng ký bằng Google bị hủy hoặc thất bại')}
                theme={theme === 'dark' ? 'filled_black' : 'outline'}
                size="large"
                width="336"
                text="signup_with"
                shape="rectangular"
              />
            </div>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800" />
              <span className="mx-3 shrink text-[11px] uppercase tracking-wider text-zinc-400">
                Hoặc đăng ký với OTP Email
              </span>
              <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800" />
            </div>

            <form onSubmit={handleRequestOtp} className="space-y-3.5">
              <div>
                <label className="block text-xs text-zinc-500 mb-1">Họ và tên</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-amber-600 dark:focus:border-[#D4AF37]"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-500 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-amber-600 dark:focus:border-[#D4AF37]"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-500 mb-1">
                  Mật khẩu (tối thiểu 6 ký tự)
                </label>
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
                <label className="block text-xs text-zinc-500 mb-1">Nhập lại mật khẩu</label>
                <div className="relative">
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 pr-9 text-sm focus:outline-none focus:border-amber-600 dark:focus:border-[#D4AF37]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    aria-label="Hiện/ẩn mật khẩu xác nhận"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="gold-btn w-full rounded-lg py-2.5 text-sm font-semibold disabled:opacity-50"
              >
                {loading ? 'Đang gửi mã OTP...' : 'Gửi mã OTP xác nhận'}
              </button>
            </form>
          </>
        ) : (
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
                    onClick={() => setOtpCode(devPreview.code)}
                    className="text-[11px] font-sans font-medium text-amber-700 dark:text-[#D4AF37] hover:underline"
                  >
                    Điền mã nhanh
                  </button>
                </div>
              </div>
            )}

            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <label className="block text-xs text-zinc-500 mb-1">Mã OTP 6 chữ số</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="123456"
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2.5 text-center text-base font-mono tracking-[0.35em] focus:outline-none focus:border-amber-600 dark:focus:border-[#D4AF37]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="gold-btn w-full rounded-lg py-2.5 text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <ShieldCheck className="h-4 w-4" />
                {loading ? 'Đang xác nhận...' : 'Xác nhận OTP & Tạo tài khoản'}
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setStep('form');
                    setOtpCode('');
                    setError('');
                  }}
                  className="inline-flex items-center gap-1 text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Sửa thông tin
                </button>
                <button
                  type="button"
                  disabled={loading || resendCooldown > 0}
                  onClick={sendOtpRequest}
                  className="text-amber-700 dark:text-[#D4AF37] hover:underline disabled:opacity-50"
                >
                  {resendCooldown > 0 ? `Gửi lại (${resendCooldown}s)` : 'Gửi lại mã OTP'}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="pt-2 border-t border-zinc-200/80 dark:border-zinc-800/80 text-center text-xs text-zinc-500 dark:text-zinc-400">
          Đã có tài khoản?{' '}
          <Link
            to="/login"
            className="font-semibold text-amber-700 dark:text-[#D4AF37] hover:underline"
          >
            Đăng nhập
          </Link>
        </div>
      </div>
    </div>
  );
};
