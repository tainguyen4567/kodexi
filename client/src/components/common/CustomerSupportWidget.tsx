import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { supportService, SupportChatMessage } from '../../services/supportService';

const QUICK_PROMPTS = [
  'Tư vấn Source Code phù hợp làm SaaS',
  'Cách mua & nhận link qua VietQR?',
  'Game nào chơi thử miễn phí ngay?',
  'Tìm công cụ nén WebP / tạo QR',
];

const WELCOME_MESSAGE: SupportChatMessage = {
  role: 'assistant',
  content:
    'Xin chào! Mình là **Trợ lý AI Kodexi**. Mình có thể tư vấn Source Code, Game Store, hướng dẫn thanh toán VietQR hoặc tìm nhanh 20 Web Tools miễn phí giúp bạn.',
  suggestedLinks: [
    { label: 'Source Code Store', path: '/store' },
    { label: 'Game Store', path: '/games' },
    { label: '20 Web Tools 0đ', path: '/tools' },
  ],
};

function renderChatText(text: string): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > last) tokens.push(text.slice(last, match.index));
    const tok = match[0];
    if (tok.startsWith('**')) {
      tokens.push(
        <strong key={key++} className="font-semibold text-zinc-900 dark:text-[#F5F2EA]">
          {tok.slice(2, -2)}
        </strong>
      );
    } else {
      tokens.push(
        <code
          key={key++}
          className="rounded bg-zinc-200/80 dark:bg-white/10 px-1 py-0.5 font-mono text-[11px]"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    last = match.index + tok.length;
  }
  if (last < text.length) tokens.push(text.slice(last));
  return tokens;
}

export const CustomerSupportWidget: React.FC = () => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<SupportChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open || !scrollRef.current) return;
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [open, messages, sending]);

  const sendPrompt = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    const userMsg: SupportChatMessage = { role: 'user', content: trimmed };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setSending(true);

    try {
      const historyPayload = nextMessages
        .slice(-8)
        .map((m) => ({ role: m.role, content: m.content }));
      const res = await supportService.sendMessage(trimmed, historyPayload);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: res.reply,
          suggestedLinks: res.suggestedLinks,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            'Hiện kết nối AI đang bận nhẹ. Bạn có thể thử hỏi lại hoặc gửi email tới `tantainguyen5342@gmail.com` để được hỗ trợ ngay.',
          suggestedLinks: [{ label: 'Trang liên hệ', path: '/contact' }],
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {open && (
        <div
          role="dialog"
          aria-label="Kodexi AI Hỗ trợ khách hàng"
          className="w-[calc(100vw-2rem)] sm:w-[390px] h-[520px] max-h-[78vh] rounded-2xl border border-amber-600/30 dark:border-[#D4AF37]/30 bg-white/95 dark:bg-[#0D0D14]/95 backdrop-blur-xl shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Top Header */}
          <div className="flex items-center justify-between gap-3 border-b border-zinc-200 dark:border-white/[0.08] bg-zinc-50/90 dark:bg-[#12121C] px-4 py-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-9 w-9 shrink-0 rounded-xl overflow-hidden border border-amber-600/35 dark:border-[#D4AF37]/40 bg-black flex items-center justify-center">
                <img
                  src="/kodexi-ai-icon.png"
                  alt="Kodexi AI"
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-semibold text-zinc-900 dark:text-[#F5F2EA] truncate">
                    Kodexi AI Support
                  </p>
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                </div>
                <p className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 truncate">
                  Trợ lý tư vấn 24/7 · Gemini AI
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMessages([WELCOME_MESSAGE])}
                title="Cuộc trò chuyện mới"
                className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-200/70 dark:hover:bg-white/[0.08] hover:text-zinc-900 dark:hover:text-white transition-colors"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Đóng khung chat AI"
                className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-200/70 dark:hover:bg-white/[0.08] hover:text-zinc-900 dark:hover:text-white transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3.5">
            {messages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={idx}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} gap-1.5`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-line ${
                      isUser
                        ? 'gold-btn font-medium rounded-br-sm'
                        : 'border border-zinc-200/90 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#151521] text-zinc-700 dark:text-zinc-200 rounded-bl-sm'
                    }`}
                  >
                    {isUser ? msg.content : renderChatText(msg.content)}
                  </div>

                  {!isUser && msg.suggestedLinks && msg.suggestedLinks.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 max-w-[92%]">
                      {msg.suggestedLinks.map((link) => (
                        <button
                          key={`${link.path}-${link.label}`}
                          type="button"
                          onClick={() => {
                            navigate(link.path);
                          }}
                          className="inline-flex items-center gap-1 rounded-full border border-amber-600/30 dark:border-[#D4AF37]/30 bg-amber-500/10 dark:bg-[#D4AF37]/10 px-2.5 py-1 text-[11px] font-medium text-amber-800 dark:text-[#F3E5AB] hover:border-amber-600 dark:hover:border-[#D4AF37] transition-colors"
                        >
                          <span>{link.label}</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {sending && (
              <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-amber-600/30 dark:border-[#D4AF37]/30 bg-amber-500/10 dark:bg-[#D4AF37]/10">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-600 dark:text-[#D4AF37]" />
                </span>
                <span>Kodexi AI đang phản hồi...</span>
              </div>
            )}

            {/* Quick Suggestion Chips on initial state */}
            {messages.length <= 1 && !sending && (
              <div className="pt-2 space-y-1.5">
                <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                  Gợi ý nhanh
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendPrompt(q)}
                      className="text-left rounded-xl border border-zinc-200 dark:border-white/[0.1] bg-zinc-50/70 dark:bg-white/[0.03] px-2.5 py-1.5 text-[11px] text-zinc-700 dark:text-zinc-300 hover:border-amber-600/40 dark:hover:border-[#D4AF37]/40 transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendPrompt(input);
            }}
            className="border-t border-zinc-200 dark:border-white/[0.08] bg-zinc-50/80 dark:bg-[#101018] p-3 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Hỏi về Source Code, Game, VietQR..."
              maxLength={1000}
              className="admin-input flex-1 py-2 text-xs sm:text-sm"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Gửi tin nhắn hỗ trợ"
              className="gold-btn inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Launcher Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="group relative inline-flex items-center gap-2.5 rounded-full border border-amber-600/40 dark:border-[#D4AF37]/45 bg-zinc-900 dark:bg-[#11111A] pl-2 pr-4 py-2 text-xs sm:text-sm font-semibold text-white dark:text-[#F5F2EA] shadow-[0_14px_38px_-10px_rgba(212,175,55,0.45)] hover:border-amber-400 dark:hover:border-[#F3E5AB] transition-all"
      >
        <span className="relative h-8 w-8 rounded-full overflow-hidden border border-[#D4AF37]/60 bg-black flex items-center justify-center shrink-0">
          <img
            src="/kodexi-ai-icon.png"
            alt="Kodexi AI"
            className="h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <Bot className="h-4 w-4 text-[#F3E5AB] hidden" />
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-[#F3E5AB]" />
          {open ? 'Thu gọn AI' : 'Hỗ trợ AI'}
        </span>
      </button>
    </div>
  );
};
