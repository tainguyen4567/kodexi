import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { SeoHead } from '../../components/common/SeoHead';

export const AdminLoginPage: React.FC = () => {
  const { user, login, loginWithGoogle } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
      navigate(loggedUser.role === 'ADMIN' ? '/admin' : '/');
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
    <div className="max-w-sm mx-auto mt-10">
      <SeoHead
        title="Đăng nhập — Kodexi"
        description="Đăng nhập vào tài khoản Kodexi bằng Google hoặc Email."
        path="/login"
      />
      <div className="bento-card p-6 space-y-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-amber-700 dark:text-[#D4AF37]" />
            <h1 className="text-lg font-semibold">Đăng nhập Kodexi</h1>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Đăng nhập bằng Google hoặc Email để sử dụng đầy đủ dịch vụ Kodexi.
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-500 dark:text-red-400">
            {error}
          </div>
        )}

        <div className="flex justify-center">
          <GoogleLogin
            onSuccess={(res) => handleGoogleSuccess(res.credential)}
            onError={() => setError('Đăng nhập Google bị hủy hoặc thất bại')}
            theme={theme === 'dark' ? 'filled_black' : 'outline'}
            size="large"
            width="336"
            text="continue_with"
            shape="rectangular"
          />
        </div>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800" />
          <span className="mx-3 shrink text-[11px] uppercase tracking-wider text-zinc-400">
            Hoặc
          </span>
          <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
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
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs text-zinc-500">Mật khẩu</label>
              <Link
                to="/forgot-password"
                className="text-[11px] font-medium text-amber-700 dark:text-[#D4AF37] hover:underline"
              >
                Quên tài khoản / mật khẩu?
              </Link>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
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
          <button
            type="submit"
            disabled={loading}
            className="gold-btn w-full rounded-lg py-2.5 text-sm font-semibold disabled:opacity-50"
          >
            {loading ? 'Đang xử lý...' : 'Đăng nhập với Email'}
          </button>
        </form>

        <div className="pt-2 border-t border-zinc-200/80 dark:border-zinc-800/80 text-center text-xs text-zinc-500 dark:text-zinc-400">
          Chưa có tài khoản?{' '}
          <Link
            to="/register"
            className="font-semibold text-amber-700 dark:text-[#D4AF37] hover:underline"
          >
            Đăng ký ngay
          </Link>
        </div>
      </div>
    </div>
  );
};
