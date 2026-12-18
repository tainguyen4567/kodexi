import nodemailer from 'nodemailer';
import { env } from '../config/env';

interface SendMailParams {
  to: string;
  subject: string;
  text: string;
  html: string;
}

export interface SendMailResult {
  sent: boolean;
  provider: 'resend' | 'smtp' | 'console-dev';
}

const escapeHtml = (str: string): string =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const isMailConfigured = (): boolean =>
  Boolean(env.resendApiKey || (env.smtpUser && env.smtpPass));

export const sendMail = async (params: SendMailParams): Promise<SendMailResult> => {
  const fromAddress = env.smtpFrom || (env.smtpUser ? `Kodexi <${env.smtpUser}>` : 'Kodexi <no-reply@kodexi.dev>');

  if (env.resendApiKey) {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [params.to],
        subject: params.subject,
        html: params.html,
        text: params.text,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      throw new Error(`Resend API error (${response.status}): ${errorText}`);
    }

    return { sent: true, provider: 'resend' };
  }

  if (env.smtpUser && env.smtpPass) {
    const transporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpPort === 465,
      auth: {
        user: env.smtpUser,
        pass: env.smtpPass,
      },
    });

    await transporter.sendMail({
      from: fromAddress,
      to: params.to,
      subject: params.subject,
      text: params.text,
      html: params.html,
    });

    return { sent: true, provider: 'smtp' };
  }

  console.info(`\n[MAIL DEV PREVIEW] To: ${params.to} | Subject: ${params.subject}\n${params.text}\n`);
  return { sent: false, provider: 'console-dev' };
};

export const sendPasswordResetEmail = async (opts: {
  to: string;
  name?: string | null;
  code: string;
  resetUrl: string;
  hasGoogle: boolean;
}): Promise<SendMailResult> => {
  const displayName = escapeHtml(opts.name?.trim() || opts.to);
  const safeCode = escapeHtml(opts.code);
  const safeUrl = escapeHtml(opts.resetUrl);
  const googleHint = opts.hasGoogle
    ? '<p style="margin:12px 0 0;font-size:13px;color:#a1a1aa;">Ghi chú: Tài khoản của bạn cũng đã liên kết với <strong>Đăng nhập Google</strong>. Bạn vẫn có thể đặt mật khẩu mới bên dưới.</p>'
    : '';

  const html = `
    <div style="font-family:Inter,Segoe UI,Arial,sans-serif;max-width:520px;margin:0 auto;background:#0b0b11;color:#f4f4f5;border:1px solid rgba(212,175,55,0.28);border-radius:14px;padding:28px;">
      <div style="font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#d4af37;font-weight:600;">Kodexi Account Recovery</div>
      <h2 style="margin:10px 0 12px;font-size:20px;color:#ffffff;">Khôi phục tài khoản &amp; đặt lại mật khẩu</h2>
      <p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#d4d4d8;">
        Xin chào <strong>${displayName}</strong>, chúng tôi đã nhận được yêu cầu khôi phục tài khoản Kodexi cho email <strong>${escapeHtml(opts.to)}</strong>.
      </p>
      <div style="background:#14141e;border:1px solid rgba(212,175,55,0.35);border-radius:10px;padding:16px;text-align:center;margin:18px 0;">
        <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.12em;color:#a1a1aa;margin-bottom:6px;">Mã xác nhận 6 số (hiệu lực 15 phút)</div>
        <div style="font-size:28px;font-weight:700;letter-spacing:6px;color:#f3e5ab;font-family:monospace;">${safeCode}</div>
      </div>
      <p style="margin:0 0 18px;font-size:13px;line-height:1.6;color:#a1a1aa;">
        Bạn có thể nhập mã 6 số ở trên trực tiếp trên website, hoặc nhấn nút bên dưới để đặt lại mật khẩu ngay:
      </p>
      <a href="${safeUrl}" style="display:inline-block;background:linear-gradient(135deg,#d4af37,#f3e5ab);color:#09090d;font-weight:700;font-size:13px;text-decoration:none;padding:11px 20px;border-radius:10px;">
        Đặt lại mật khẩu ngay
      </a>
      ${googleHint}
      <p style="margin:20px 0 0;font-size:12px;color:#71717a;border-top:1px solid rgba(255,255,255,0.08);padding-top:14px;">
        Nếu bạn không yêu cầu thao tác này, vui lòng bỏ qua email. Mật khẩu hiện tại của bạn vẫn an toàn.
      </p>
    </div>
  `;

  const text = [
    `Xin chào ${opts.name?.trim() || opts.to},`,
    `Mã xác nhận khôi phục tài khoản Kodexi (hiệu lực 15 phút): ${opts.code}`,
    `Hoặc truy cập link để đặt lại mật khẩu: ${opts.resetUrl}`,
    opts.hasGoogle ? 'Tài khoản này cũng hỗ trợ đăng nhập trực tiếp bằng Google.' : '',
  ]
    .filter(Boolean)
    .join('\n');

  return sendMail({
    to: opts.to,
    subject: `[Kodexi] Mã khôi phục tài khoản: ${opts.code}`,
    html,
    text,
  });
};
