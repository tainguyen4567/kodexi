import React from 'react';
import { Shield } from 'lucide-react';

export const PrivacyPage: React.FC = () => {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-2.5">
        <Shield className="h-6 w-6 text-amber-700 dark:text-[#D4AF37]" />
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold">Chính sách bảo mật (Privacy Policy)</h1>
      </div>

      <div className="bento-card p-6 md:p-8 space-y-4 text-sm sm:text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-300">
        <p>
          <strong>Kodexi</strong> tôn trọng và cam kết bảo vệ quyền riêng tư của người dùng khi truy
          cập website và sử dụng các công cụ lập trình trên nền tảng.
        </p>

        <h2 className="text-base font-semibold text-zinc-900 dark:text-white pt-2">
          1. Dữ liệu xử lý trên Client-Side Web Tools
        </h2>
        <p>
          Tất cả công cụ tại mục <strong>/tools</strong> (Tạo mã QR gắn Logo, Nén ảnh WebP, Format
          JSON/SQL, Tạo mã VietQR) đều chạy 100% trực tiếp trên trình duyệt của bạn. Hình ảnh, văn
          bản hoặc dữ liệu bạn nhập không được gửi hay lưu trữ trên máy chủ của Kodexi.
        </p>

        <h2 className="text-base font-semibold text-zinc-900 dark:text-white pt-2">
          2. Thông tin tài khoản & Email đăng ký
        </h2>
        <p>
          Khi bạn đăng nhập bằng Google OAuth hoặc đăng ký nhận Source Code 0đ, Kodexi chỉ lưu trữ
          tên hiển thị, địa chỉ email và ảnh đại diện nhằm mục đích xác thực quyền truy cập sản
          phẩm và gửi tài nguyên bạn đã yêu cầu. Chúng tôi không bán hoặc chia sẻ email cho bên thứ
          ba.
        </p>

        <h2 className="text-base font-semibold text-zinc-900 dark:text-white pt-2">
          3. Cookies & Quảng cáo bên thứ ba (Google AdSense)
        </h2>
        <p>
          Website có thể sử dụng Cookie để lưu giao diện Dark/Light và phiên đăng nhập. Khi Google
          AdSense được kích hoạt, Google và các đối tác có thể sử dụng cookie để hiển thị quảng cáo
          phù hợp dựa trên lượt truy cập trước đó của bạn. Bạn có thể tắt quảng cáo cá nhân hóa tại{' '}
          <a
            href="https://adssettings.google.com"
            target="_blank"
            rel="noreferrer"
            className="text-indigo-400 hover:underline"
          >
            Google Ads Settings
          </a>
          .
        </p>

        <h2 className="text-base font-semibold text-zinc-900 dark:text-white pt-2">
          4. Liên hệ về quyền riêng tư
        </h2>
        <p>
          Mọi thắc mắc về dữ liệu cá nhân hoặc yêu cầu xóa tài khoản, vui lòng liên hệ qua email:{' '}
          <a href="mailto:tantainguyen5342@gmail.com" className="text-indigo-400 hover:underline">
            tantainguyen5342@gmail.com
          </a>
          .
        </p>
      </div>
    </div>
  );
};
