import React from 'react';
import { Mail, MessageSquare } from 'lucide-react';

export const ContactPage: React.FC = () => {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-2.5">
        <MessageSquare className="h-6 w-6 text-amber-700 dark:text-[#D4AF37]" />
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold">Liên hệ &amp; Hợp tác</h1>
      </div>

      <div className="bento-card p-6 md:p-8 space-y-5 text-sm sm:text-[15px] text-zinc-600 dark:text-zinc-300">
        <p>
          Bạn có câu hỏi về Source Code, báo lỗi công cụ, hoặc muốn hợp tác đặt quảng cáo / tài trợ
          trên <strong>Kodexi</strong>? Hãy liên hệ trực tiếp qua các kênh bên dưới:
        </p>

        <div className="space-y-3 pt-2">
          <div className="flex items-center gap-3 rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
            <Mail className="h-5 w-5 text-indigo-400 shrink-0" />
            <div>
              <p className="text-xs text-zinc-500">Email hỗ trợ & Tài trợ</p>
              <a
                href="mailto:tantainguyen5342@gmail.com"
                className="font-medium text-zinc-900 dark:text-white hover:text-indigo-400"
              >
                tantainguyen5342@gmail.com
              </a>
            </div>
          </div>
        </div>

        <p className="text-xs text-zinc-500">
          Thời gian phản hồi dự kiến: trong vòng 24 giờ làm việc.
        </p>
      </div>
    </div>
  );
};
