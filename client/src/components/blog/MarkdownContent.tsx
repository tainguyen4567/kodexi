import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface MarkdownContentProps {
  content: string;
}

function renderInline(text: string): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)]+\)|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      tokens.push(
        <strong key={key++} className="font-semibold text-zinc-900 dark:text-[#F5F2EA]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      tokens.push(
        <code
          key={key++}
          className="rounded-md border border-zinc-200 dark:border-white/[0.1] bg-zinc-100 dark:bg-[#0B0B11] px-1.5 py-0.5 font-mono text-[13px] text-amber-800 dark:text-[#F3E5AB]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('[') && token.includes('](')) {
      const splitIdx = token.indexOf('](');
      const label = token.slice(1, splitIdx);
      const href = token.slice(splitIdx + 2, -1);
      tokens.push(
        <a
          key={key++}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-amber-700 dark:text-[#F3E5AB] underline decoration-amber-600/40 underline-offset-4 hover:decoration-amber-500"
        >
          {label}
        </a>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      tokens.push(
        <em key={key++} className="italic text-zinc-700 dark:text-zinc-200">
          {token.slice(1, -1)}
        </em>
      );
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }

  return tokens;
}

const CodeBlock: React.FC<{ lang: string; code: string }> = ({ lang, code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="my-5 overflow-hidden rounded-2xl border border-zinc-200 dark:border-white/[0.1] bg-zinc-950 text-zinc-100 shadow-sm">
      <div className="flex items-center justify-between border-b border-white/[0.08] bg-white/[0.03] px-4 py-2 text-[11px] font-mono text-zinc-400">
        <span>{lang || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 hover:bg-white/[0.08] hover:text-white transition-colors"
        >
          {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
          {copied ? 'Đã copy' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 text-xs sm:text-[13px] leading-relaxed font-mono">
        <code>{code}</code>
      </pre>
    </div>
  );
};

export const MarkdownContent: React.FC<MarkdownContentProps> = ({ content }) => {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      blocks.push(<CodeBlock key={key++} lang={lang} code={codeLines.join('\n')} />);
      i += 1;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      blocks.push(<hr key={key++} className="my-6 border-zinc-200 dark:border-white/[0.08]" />);
      i += 1;
      continue;
    }

    // Headings
    if (trimmed.startsWith('### ')) {
      blocks.push(
        <h3
          key={key++}
          className="mt-7 mb-2.5 font-serif text-lg sm:text-xl font-semibold text-zinc-900 dark:text-[#F5F2EA]"
        >
          {renderInline(trimmed.slice(4))}
        </h3>
      );
      i += 1;
      continue;
    }
    if (trimmed.startsWith('## ')) {
      blocks.push(
        <h2
          key={key++}
          className="mt-8 mb-3 font-serif text-xl sm:text-2xl font-semibold text-zinc-900 dark:text-[#F5F2EA] border-b border-zinc-200/70 dark:border-white/[0.07] pb-2"
        >
          {renderInline(trimmed.slice(3))}
        </h2>
      );
      i += 1;
      continue;
    }
    if (trimmed.startsWith('# ')) {
      blocks.push(
        <h2
          key={key++}
          className="mt-8 mb-3 font-serif text-2xl sm:text-[1.7rem] font-semibold text-zinc-900 dark:text-[#F5F2EA]"
        >
          {renderInline(trimmed.slice(2))}
        </h2>
      );
      i += 1;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(lines[i].trim().slice(2));
        i += 1;
      }
      blocks.push(
        <blockquote
          key={key++}
          className="my-4 border-l-2 border-amber-600 dark:border-[#D4AF37] bg-amber-500/5 dark:bg-[#D4AF37]/5 px-4 py-3 rounded-r-xl text-sm sm:text-[15px] italic text-zinc-700 dark:text-zinc-300"
        >
          {renderInline(quoteLines.join(' '))}
        </blockquote>
      );
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ul key={key++} className="my-4 space-y-2 pl-5 list-disc marker:text-amber-600 dark:marker:text-[#D4AF37]">
          {items.map((item, idx) => (
            <li key={idx} className="text-sm sm:text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
              {renderInline(item)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ol key={key++} className="my-4 space-y-2 pl-5 list-decimal marker:font-mono marker:text-amber-700 dark:marker:text-[#F3E5AB]">
          {items.map((item, idx) => (
            <li key={idx} className="text-sm sm:text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
              {renderInline(item)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Empty line
    if (!trimmed) {
      i += 1;
      continue;
    }

    // Paragraph (combine consecutive plain lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('> ') &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^(-{3,}|\*{3,})$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    blocks.push(
      <p key={key++} className="my-3.5 text-sm sm:text-[15px] leading-[1.78] text-zinc-700 dark:text-zinc-300">
        {renderInline(paraLines.join(' '))}
      </p>
    );
  }

  return <div className="space-y-1">{blocks}</div>;
};
