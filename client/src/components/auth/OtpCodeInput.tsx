import React, { useRef } from 'react';

interface OtpCodeInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  length?: number;
}

export const OtpCodeInput: React.FC<OtpCodeInputProps> = ({
  value,
  onChange,
  disabled = false,
  length = 6,
}) => {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, idx) => value[idx] || '');

  const setDigitAt = (index: number, char: string) => {
    const next = Array.from({ length }, (_, idx) => value[idx] || '');
    next[index] = char;
    onChange(next.join('').replace(/\D/g, '').slice(0, length));
  };

  const handleChange = (index: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, '');
    if (!cleaned) {
      setDigitAt(index, '');
      return;
    }

    if (cleaned.length > 1) {
      const merged = cleaned.slice(0, length);
      onChange(merged);
      const focusIdx = Math.min(merged.length, length - 1);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    setDigitAt(index, cleaned[0]);
    if (index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (digits[index]) {
        e.preventDefault();
        setDigitAt(index, '');
      } else if (index > 0) {
        e.preventDefault();
        setDigitAt(index - 1, '');
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    if (!pasted) return;
    onChange(pasted);
    const focusIdx = Math.min(pasted.length, length - 1);
    inputRefs.current[focusIdx]?.focus();
  };

  return (
    <div className="grid grid-cols-6 gap-2">
      {digits.map((digit, idx) => (
        <input
          key={idx}
          ref={(el) => {
            inputRefs.current[idx] = el;
          }}
          name={`otp_digit_${idx + 1}`}
          type="text"
          inputMode="numeric"
          autoComplete={idx === 0 ? 'one-time-code' : 'off'}
          data-lpignore="true"
          data-1p-ignore="true"
          data-form-type="other"
          maxLength={length}
          disabled={disabled}
          value={digit}
          onChange={(e) => handleChange(idx, e.target.value)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          onPaste={handlePaste}
          aria-label={`Chữ số OTP thứ ${idx + 1}`}
          className={`h-11 w-full rounded-xl border text-center font-mono text-base font-semibold transition-all focus:outline-none ${
            digit
              ? 'border-amber-600/60 dark:border-[#D4AF37]/60 bg-amber-500/5 dark:bg-[#D4AF37]/10 text-zinc-900 dark:text-[#F3E5AB]'
              : 'border-zinc-200 dark:border-white/[0.1] bg-zinc-50/70 dark:bg-[#0B0B11] text-zinc-900 dark:text-zinc-100'
          } focus:border-amber-600 dark:focus:border-[#D4AF37] focus:ring-2 focus:ring-amber-500/20 dark:focus:ring-[#D4AF37]/20 disabled:opacity-50`}
        />
      ))}
    </div>
  );
};
