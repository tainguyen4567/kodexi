import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, KeyRound } from 'lucide-react';
import { authService } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import { SeoHead } from '../components/common/SeoHead';

export const ResetPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token')?.trim() || '';
  const { applyAuthSession } = useAuth();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!token) {
      setError('Thiếu token khôi phục từ liên kết email.');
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
      const res = await authService.resetPassword({ token, password });
      applyAuthSession(res.token, res.user);
      setDone(true);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Liên kết đã hết hạn hoặc không hợp lệ';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto mt-10">
      <SeoHead
        title="Đặt lại mật khẩu — Kodexi"
        description="Tạo mật khẩu mới cho tài khoản Kodexi."
        path="/reset-password"
      />
      <div className="bento-card p-6 space-y-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-amber-700 dark:text-[#D4AF37]" />
            <h1 className="text-lg font-semibold">Đặt lại mật khẩu mới</h1>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Thiết lập mật khẩu mới cho tài khoản Kodexi của bạn.
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-500 dark:text-red-400">
            {error}
          </div>
        )}

        {!token ? (
          <div className="space-y-4 text-xs text-zinc-600 dark:text-zinc-400">
            <p>Liên kết đặt lại mật khẩu thiếu token hoặc không hợp lệ.</p>
            <Link
              to="/forgot-password"
              className="gold-btn block w-full text-center rounded-lg py-2.5 text-sm font-semibold"
            >
              Yêu cầu mã khôi phục mới
            </Link>
          </div>
        ) : done ? (
          <div className="space-y-4 text-center py-2">
            <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto" />
            <div className="space-y-1">
              <p className="text-sm font-semibold">Mật khẩu đã được cập nhật!</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Bạn đã được đăng nhập tự động vào hệ thống.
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
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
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
              {loading ? 'Đang cập nhật...' : 'Xác nhận đổi mật khẩu'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
