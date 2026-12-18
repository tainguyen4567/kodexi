import React, { useState } from 'react';
import { Check, Coffee, Copy, X } from 'lucide-react';
import { formatVND } from '../../utils/format';

const AMOUNTS = [20000, 50000, 100000];

export const CoffeeDonateBar: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(20000);
  const [copied, setCopied] = useState(false);

  const bankId = import.meta.env.VITE_DONATE_BANK_ID || 'TPB';
  const accountNo = import.meta.env.VITE_DONATE_ACCOUNT_NO || '32123122004';
  const accountName = import.meta.env.VITE_DONATE_ACCOUNT_NAME || 'NGUYEN TAN TAI';

  const qrUrl = `https://img.vietqr.io/image/${bankId}-${encodeURIComponent(
    accountNo
  )}-compact2.png?amount=${amount}&addInfo=${encodeURIComponent(
    'Moi Kodexi ca phe'
  )}&accountName=${encodeURIComponent(accountName)}`;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(accountNo);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <>
      <div className="bento-card p-5 flex flex-wrap items-center justify-between gap-4 border-amber-600/20 dark:border-[#D4AF37]/20">
        <div className="flex items-center gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-600/35 dark:border-[#D4AF37]/35 bg-amber-500/10 dark:bg-[#D4AF37]/15 text-amber-700 dark:text-[#F3E5AB]">
            <Coffee className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm sm:text-base font-semibold">Công cụ hữu ích cho công việc của bạn?</p>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              Mời đội ngũ Kodexi một ly cà phê qua VietQR để duy trì 20 công cụ miễn phí không giới hạn.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="gold-btn inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold"
        >
          <Coffee className="h-4 w-4" />
          Mời cà phê VietQR
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bento-card w-full max-w-sm p-6 space-y-4 bg-white dark:bg-zinc-900">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Coffee className="h-4 w-4 text-amber-400" />
                <h3 className="font-semibold text-sm">Cảm ơn bạn đã ủng hộ Kodexi!</h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {AMOUNTS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAmount(val)}
                  className={`rounded-lg border py-1.5 text-xs font-medium transition-colors ${
                    amount === val
                      ? 'border-amber-500 bg-amber-500/15 text-amber-400'
                      : 'border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  {formatVND(val)}
                </button>
              ))}
            </div>

            <div className="flex flex-col items-center rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white p-3">
              <img src={qrUrl} alt="VietQR Donate" className="w-52 h-auto rounded" />
            </div>

            <div className="flex items-center justify-between rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-xs">
              <div>
                <span className="text-zinc-500">{bankId}: </span>
                <span className="font-mono font-medium">{accountNo}</span>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 text-indigo-400 hover:underline"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Đã copy' : 'Copy STK'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
