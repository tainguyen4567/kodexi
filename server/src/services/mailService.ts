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
  const fromAddress =
    env.smtpFrom || (env.smtpUser ? `Kodexi <${env.smtpUser}>` : 'Kodexi <no-reply@kodexi.dev>');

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

export const sendRegistrationOtpEmail = async (opts: {
  to: string;
  name: string;
  code: string;
}): Promise<SendMailResult> => {
  const displayName = escapeHtml(opts.name.trim() || opts.to);
  const safeCode = escapeHtml(opts.code);

  const html = `
    <div style="font-family:Inter,Segoe UI,Arial,sans-serif;max-width:520px;margin:0 auto;background:#0b0b11;color:#f4f4f5;border:1px solid rgba(212,175,55,0.28);border-radius:14px;padding:28px;">
      <div style="font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#d4af37;font-weight:600;">Kodexi Verification</div>
      <h2 style="margin:10px 0 12px;font-size:20px;color:#ffffff;">Xác nhận đăng ký tài khoản</h2>
      <p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#d4d4d8;">
        Xin chào <strong>${displayName}</strong>, cảm ơn bạn đã đăng ký tài khoản tại Kodexi với email <strong>${escapeHtml(opts.to)}</strong>.
      </p>
      <div style="background:#14141e;border:1px solid rgba(212,175,55,0.35);border-radius:10px;padding:16px;text-align:center;margin:18px 0;">
        <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.12em;color:#a1a1aa;margin-bottom:6px;">Mã OTP xác nhận đăng ký (hiệu lực 15 phút)</div>
        <div style="font-size:28px;font-weight:700;letter-spacing:6px;color:#f3e5ab;font-family:monospace;">${safeCode}</div>
      </div>
      <p style="margin:0;font-size:13px;line-height:1.6;color:#a1a1aa;">
        Nhập mã OTP gồm 6 chữ số ở trên vào trang đăng ký để kích hoạt tài khoản của bạn. Không chia sẻ mã này với bất kỳ ai.
      </p>
      <p style="margin:20px 0 0;font-size:12px;color:#71717a;border-top:1px solid rgba(255,255,255,0.08);padding-top:14px;">
        Nếu bạn không thực hiện đăng ký này, bạn có thể bỏ qua email.
      </p>
    </div>
  `;

  const text = [
    `Xin chào ${opts.name.trim() || opts.to},`,
    `Mã OTP xác nhận đăng ký tài khoản Kodexi (hiệu lực 15 phút): ${opts.code}`,
    'Vui lòng nhập mã OTP này trên website để hoàn tất tạo tài khoản.',
  ].join('\n');

  return sendMail({
    to: opts.to,
    subject: `[Kodexi] Mã OTP xác nhận đăng ký: ${opts.code}`,
    html,
    text,
  });
};

export const sendPasswordResetEmail = async (opts: {
  to: string;
  name?: string | null;
  code: string;
  hasGoogle: boolean;
}): Promise<SendMailResult> => {
  const displayName = escapeHtml(opts.name?.trim() || opts.to);
  const safeCode = escapeHtml(opts.code);
  const googleHint = opts.hasGoogle
    ? '<p style="margin:14px 0 0;font-size:13px;color:#a1a1aa;">Ghi chú: Tài khoản của bạn cũng đã liên kết với <strong>Đăng nhập Google</strong>. Sau khi xác nhận OTP, bạn vẫn có thể đăng nhập bằng cả Google lẫn mật khẩu mới.</p>'
    : '';

  const html = `
    <div style="font-family:Inter,Segoe UI,Arial,sans-serif;max-width:520px;margin:0 auto;background:#0b0b11;color:#f4f4f5;border:1px solid rgba(212,175,55,0.28);border-radius:14px;padding:28px;">
      <div style="font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#d4af37;font-weight:600;">Kodexi Account Recovery</div>
      <h2 style="margin:10px 0 12px;font-size:20px;color:#ffffff;">Mã OTP khôi phục tài khoản</h2>
      <p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#d4d4d8;">
        Xin chào <strong>${displayName}</strong>, chúng tôi đã nhận được yêu cầu khôi phục tài khoản &amp; đặt lại mật khẩu cho email <strong>${escapeHtml(opts.to)}</strong>.
      </p>
      <div style="background:#14141e;border:1px solid rgba(212,175,55,0.35);border-radius:10px;padding:16px;text-align:center;margin:18px 0;">
        <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.12em;color:#a1a1aa;margin-bottom:6px;">Mã OTP 6 số (hiệu lực 15 phút)</div>
        <div style="font-size:28px;font-weight:700;letter-spacing:6px;color:#f3e5ab;font-family:monospace;">${safeCode}</div>
      </div>
      <p style="margin:0;font-size:13px;line-height:1.6;color:#a1a1aa;">
        Nhập mã OTP ở trên tại trang Quên mật khẩu để xác minh và thiết lập mật khẩu mới. Không chia sẻ mã này với bất kỳ ai.
      </p>
      ${googleHint}
      <p style="margin:20px 0 0;font-size:12px;color:#71717a;border-top:1px solid rgba(255,255,255,0.08);padding-top:14px;">
        Nếu bạn không yêu cầu thao tác này, vui lòng bỏ qua email. Mật khẩu hiện tại của bạn vẫn an toàn.
      </p>
    </div>
  `;

  const text = [
    `Xin chào ${opts.name?.trim() || opts.to},`,
    `Mã OTP khôi phục tài khoản Kodexi (hiệu lực 15 phút): ${opts.code}`,
    'Nhập mã OTP này trên website để đặt lại mật khẩu mới.',
    opts.hasGoogle ? 'Tài khoản này cũng hỗ trợ đăng nhập trực tiếp bằng Google.' : '',
  ]
    .filter(Boolean)
    .join('\n');

  return sendMail({
    to: opts.to,
    subject: `[Kodexi] Mã OTP khôi phục mật khẩu: ${opts.code}`,
    html,
    text,
  });
};
