import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, QrCode, ShieldCheck } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { SeoHead } from '../../components/common/SeoHead';
import { AuthSplitShell } from '../../components/auth/AuthSplitShell';

export const AdminLoginPage: React.FC = () => {
  const { user, login, loginWithGoogle } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      navigate(user.role === 'ADMIN' ? '/admin' : '/', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const loggedUser = await login(email.trim(), password);
      navigate(loggedUser.role === 'ADMIN' ? '/admin' : '/', { replace: true });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Email hoặc mật khẩu không chính xác';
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
        'Đăng nhập Google thất bại';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Đăng nhập — Kodexi"
        description="Đăng nhập vào tài khoản Kodexi bằng Google hoặc Email."
        path="/login"
      />
      <AuthSplitShell
        activeTab="login"
        badge="KODEXI DEV PLATFORM · OAUTH 2.0"
        titlePrefix="Một tài khoản, trọn vẹn hệ sinh thái"
        titleAccent="Kodexi."
        subtitle="Quản lý kho Source Code đã mua, tải Game Studio, đồng bộ hóa đơn VietQR và sử dụng 20 công cụ Web Tools chạy trực tiếp trên trình duyệt."
        features={[
          {
            icon: <QrCode className="h-4 w-4" />,
            title: 'Đối soát VietQR tự động',
            description:
              'Mở khóa quyền tải Source Code và Game Asset nhanh chóng sau khi xác nhận chuyển khoản.',
            tone: 'gold',
          },
          {
            icon: <ShieldCheck className="h-4 w-4" />,
            title: '20 Web Tools 100% Client-Side 0đ',
            description:
              'Toàn bộ dữ liệu JWT, JSON, QR và nén ảnh chỉ xử lý cục bộ trong RAM trình duyệt của bạn.',
            tone: 'emerald',
          },
        ]}
        stats={[
          { value: '20+', label: 'Web Tools miễn phí', tone: 'gold' },
          { value: '100%', label: 'Client-Side Privacy', tone: 'emerald' },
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
            <p className="text-[11px] font-mono text-amber-700 dark:text-[#D4AF37]">/login</p>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold leading-tight text-zinc-900 dark:text-[#F5F2EA]">
              Chào mừng trở lại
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
            onError={() => setError('Đăng nhập Google bị hủy hoặc thất bại')}
            theme={theme === 'dark' ? 'filled_black' : 'outline'}
            size="large"
            width="370"
            text="continue_with"
            shape="rectangular"
          />
        </div>

        <div className="relative flex items-center py-0.5">
          <div className="flex-grow border-t border-zinc-200 dark:border-white/[0.08]" />
          <span className="mx-3 shrink text-[11px] font-mono text-zinc-400">hoặc bằng Email</span>
          <div className="flex-grow border-t border-zinc-200 dark:border-white/[0.08]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1.5">Email</label>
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

          <div>
            <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1.5">
              Mật khẩu
            </label>
            <div className="relative">
              <Lock className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-zinc-200 dark:border-white/[0.1] bg-zinc-50/70 dark:bg-[#0B0B11] pl-9 pr-9 py-2.5 text-sm focus:outline-none focus:border-amber-600 dark:focus:border-[#D4AF37]"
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

          <div className="flex items-center justify-between text-xs pt-0.5">
            <label className="inline-flex items-center gap-2 cursor-pointer text-zinc-600 dark:text-zinc-400 select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-zinc-300 dark:border-zinc-700 accent-[#D4AF37]"
              />
              Ghi nhớ đăng nhập
            </label>
            <Link
              to="/forgot-password"
              className="font-medium text-amber-700 dark:text-[#D4AF37] hover:underline"
            >
              Quên mật khẩu?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="gold-btn w-full rounded-xl py-2.5 text-sm font-semibold disabled:opacity-50"
          >
            {loading ? 'Đang đăng nhập...' : 'Đăng nhập vào Kodexi'}
          </button>
        </form>

        <div className="pt-3 border-t border-zinc-200/80 dark:border-white/[0.08] text-center text-xs text-zinc-500 dark:text-zinc-400">
          Chưa có tài khoản?{' '}
          <Link
            to="/register"
            className="font-semibold text-amber-700 dark:text-[#F3E5AB] hover:underline"
          >
            Đăng ký ngay →
          </Link>
        </div>
      </AuthSplitShell>
    </>
  );
};
