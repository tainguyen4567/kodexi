import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Send, ShieldCheck, Zap } from 'lucide-react';
import { subscriberService } from '../../services/subscriberService';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus('loading');
    try {
      await subscriberService.subscribe(email.trim(), 'FOOTER');
      setStatus('done');
      setEmail('');
    } catch {
      setStatus('error');
    }
  };

  return (
    <footer className="border-t border-zinc-200/90 dark:border-[#D4AF37]/15 bg-white/85 dark:bg-[#08080D]/90 mt-20">
      <div className="w-full px-4 sm:px-8 lg:px-12 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
        {/* Brand column */}
        <div className="lg:col-span-4 space-y-3">
          <Link to="/" className="inline-flex items-center gap-2.5 font-semibold">
            <img src="/logo.png" alt="Kodexi logo" className="h-8 w-8 object-contain" />
            <div>
              <span className="block text-base font-semibold">Kodexi</span>
              <span className="block text-[11px] font-mono text-amber-700 dark:text-[#D4AF37]">dev.platform</span>
            </div>
          </Link>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-sm">
            Hệ sinh thái Source Code thực chiến, Game Studio, 20 Web Tools 100% Client-Side và Tech
            Blog chuyên sâu cho lập trình viên Việt Nam.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-600/25 dark:border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              100% Client-Side
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-600/30 dark:border-[#D4AF37]/30 bg-amber-500/10 dark:bg-[#D4AF37]/10 px-2.5 py-1 text-xs font-medium text-amber-800 dark:text-[#D4AF37]">
              <Zap className="h-3.5 w-3.5" />
              VietQR Tự Động
            </span>
          </div>
        </div>

        {/* Navigation column 1 */}
        <div className="lg:col-span-2 space-y-3 text-sm">
          <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">
            Hệ sinh thái
          </p>
          <ul className="space-y-2 text-zinc-600 dark:text-zinc-400">
            <li>
              <Link to="/store" className="hover:text-[#D4AF37] transition-colors">
                Digital Source Code
              </Link>
            </li>
            <li>
              <Link to="/games" className="hover:text-[#D4AF37] transition-colors">
                Game Store
              </Link>
            </li>
            <li>
              <Link to="/tools" className="hover:text-[#D4AF37] transition-colors">
                20 Web Tools 0đ
              </Link>
            </li>
            <li>
              <Link to="/blog" className="hover:text-[#D4AF37] transition-colors">
                Tech Blog
              </Link>
            </li>
          </ul>
        </div>

        {/* Navigation column 2 */}
        <div className="lg:col-span-2 space-y-3 text-sm">
          <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">
            Hỗ trợ & Pháp lý
          </p>
          <ul className="space-y-2 text-zinc-600 dark:text-zinc-400">
            <li>
              <Link to="/deals" className="hover:text-[#D4AF37] transition-colors">
                Ưu đãi & Hạ tầng
              </Link>
            </li>
            <li>
              <Link to="/privacy" className="hover:text-[#D4AF37] transition-colors">
                Chính sách bảo mật
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-[#D4AF37] transition-colors">
                Liên hệ hợp tác
              </Link>
            </li>
          </ul>
        </div>

        {/* Lead Magnet Newsletter */}
        <div className="lg:col-span-4">
          <div className="bento-card p-5 space-y-3 border-amber-600/25 dark:border-[#D4AF37]/25">
            <span className="inline-block font-mono text-xs uppercase tracking-widest text-amber-700 dark:text-[#D4AF37]">
              Weekly Digest • 0đ
            </span>
            <h4 className="text-base font-semibold">Nhận Source Code & Tech Digest</h4>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
              Gửi tặng template mới & cập nhật game miễn phí hàng tuần. Không spam.
            </p>
            <form onSubmit={handleSubscribe} className="flex items-center gap-2 pt-1">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email nhận source code 0đ..."
                className="flex-1 min-w-0 rounded-xl border border-zinc-200 dark:border-white/[0.1] bg-transparent px-3 py-2 text-xs focus:outline-none focus:border-[#D4AF37]"
              />
              <button
                type="submit"
                disabled={status === 'loading'}
                className="gold-btn inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs shrink-0 disabled:opacity-50"
              >
                {status === 'done' ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Đã lưu
                  </>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    Đăng ký
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="border-t border-zinc-200/70 dark:border-white/[0.06] px-4 sm:px-8 lg:px-12 py-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500">
        <span>© {new Date().getFullYear()} Kodexi Ecosystem — Thiết kế & vận hành tại Việt Nam.</span>
        <span className="font-mono">Obsidian Velvet Edition</span>
      </div>
    </footer>
  );
};
