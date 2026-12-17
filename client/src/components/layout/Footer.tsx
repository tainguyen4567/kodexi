import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Send, CheckCircle2 } from 'lucide-react';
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
    <footer className="border-t border-zinc-200/80 dark:border-zinc-800/80 py-10 mt-16">
      <div className="w-full px-4 sm:px-8 lg:px-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <Link to="/" className="inline-flex items-center gap-2 font-semibold text-sm">
            <img src="/logo.png" alt="Kodexi logo" className="h-5 w-5 object-contain" />
            <span>Kodexi</span>
          </Link>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Digital Store, Client-Side Dev Tools & Tech Blog — Built with TypeScript.
          </p>
          <div className="mt-2 flex items-center gap-4 text-xs text-zinc-500">
            <Link to="/privacy" className="hover:text-zinc-900 dark:hover:text-white transition-colors">
              Chính sách bảo mật
            </Link>
            <Link to="/contact" className="hover:text-zinc-900 dark:hover:text-white transition-colors">
              Liên hệ
            </Link>
          </div>
        </div>

        <form onSubmit={handleSubscribe} className="flex w-full md:w-auto items-center gap-2">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email nhận source code 0đ..."
            className="w-full md:w-64 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-1.5 text-xs focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
          />
          <button
            type="submit"
            disabled={status === 'loading'}
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-3 py-1.5 text-xs font-medium hover:opacity-90 disabled:opacity-50"
          >
            {status === 'done' ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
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
    </footer>
  );
};
