import { PrismaClient, Role, PostStatus } from '@prisma/client';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@kodexi.dev';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123456';
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { passwordHash, role: Role.ADMIN },
    create: {
      email: adminEmail,
      name: 'Kodexi Admin',
      passwordHash,
      role: Role.ADMIN,
    },
  });

  const vultr = await prisma.affiliateLink.upsert({
    where: { code: 'vultr-vps' },
    update: {},
    create: {
      code: 'vultr-vps',
      name: 'Vultr Cloud Compute ($100 Free Credit)',
      targetUrl: 'https://www.vultr.com/',
      category: 'Hosting / VPS',
      description: 'Deploy Node.js & PostgreSQL với chi phí tối ưu, tặng $100 credit trải nghiệm.',
    },
  });

  await prisma.affiliateLink.upsert({
    where: { code: 'cursor-ai' },
    update: {},
    create: {
      code: 'cursor-ai',
      name: 'Cursor AI Code Editor',
      targetUrl: 'https://www.cursor.com/',
      category: 'AI Tool',
      description: 'IDE tích hợp AI giúp tăng tốc độ code TypeScript/React gấp 3 lần.',
    },
  });

  await prisma.affiliateLink.upsert({
    where: { code: 'digitalocean' },
    update: {},
    create: {
      code: 'digitalocean',
      name: 'DigitalOcean Cloud ($200 Free Credit)',
      targetUrl: 'https://www.digitalocean.com/',
      category: 'Hosting / VPS',
      description: 'Tặng $200 credit 60 ngày cho tài khoản mới để deploy Node.js, Docker & PostgreSQL.',
    },
  });

  await prisma.affiliateLink.upsert({
    where: { code: 'namecheap-domain' },
    update: {},
    create: {
      code: 'namecheap-domain',
      name: 'Namecheap — Mua tên miền .dev / .com giá rẻ',
      targetUrl: 'https://www.namecheap.com/',
      category: 'Domain',
      description: 'Đăng ký tên miền uy tín, miễn phí WhoisGuard bảo mật thông tin chủ sở hữu.',
    },
  });

  await prisma.product.upsert({
    where: { slug: 'saas-starter-kit-ts' },
    update: {},
    create: {
      title: 'SaaS Starter Kit (React + Node.js + Prisma)',
      slug: 'saas-starter-kit-ts',
      tagline: 'Boilerplate Fullstack TypeScript chuẩn production, tích hợp sẵn JWT & VietQR.',
      description:
        'Bộ source code hoàn chỉnh giúp bạn tiết kiệm 40+ giờ setup dự án SaaS: Auth JWT, phân quyền Role, Prisma PostgreSQL, Tailwind UI chuẩn Linear/Vercel, và sẵn sàng deploy Cloudflare Pages + Render.',
      price: 299000,
      originalPrice: 499000,
      isFree: false,
      techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Express', 'PostgreSQL', 'Prisma'],
      features: [
        'Fullstack TypeScript End-to-End',
        'Authentication JWT + Role-based Access Control',
        'Swagger OpenAPI tích hợp sẵn',
        'Dark/Light Mode mượt mà',
      ],
      version: '1.2.0',
      isPublished: true,
    },
  });

  await prisma.product.upsert({
    where: { slug: 'express-ts-clean-template' },
    update: {},
    create: {
      title: 'Express + TypeScript Layered API Template (0đ)',
      slug: 'express-ts-clean-template',
      tagline: 'Template Backend Express + Zod + Prisma + Swagger miễn phí cho dự án mới.',
      description:
        'Lead Magnet miễn phí dành cho lập trình viên: cấu trúc Layered Architecture chuẩn mực (Routes -> Controllers -> Services), xử lý lỗi tập trung và validate request với Zod.',
      price: 0,
      originalPrice: 0,
      isFree: true,
      techStack: ['Node.js', 'Express', 'TypeScript', 'Zod', 'Prisma', 'Swagger'],
      features: [
        'Cấu trúc Layered chuẩn Clean Code',
        'Validate DTO bằng Zod',
        'Tài liệu Swagger UI tự động',
      ],
      version: '1.0.0',
      isPublished: true,
    },
  });

  await prisma.post.upsert({
    where: { slug: 'kien-truc-layered-nodejs-typescript-chuan-production' },
    update: {},
    create: {
      title: 'Kiến trúc Layered Node.js + TypeScript chuẩn Production cho dự án Indie',
      slug: 'kien-truc-layered-nodejs-typescript-chuan-production',
      excerpt:
        'Cách tách biệt Routes, Controllers, Services và Zod Validators để code Backend dễ bảo trì, dễ test và scale mượt mà.',
      content: `## Tại sao không nên viết hết logic vào Controller?

Khi dự án bắt đầu phình to, việc dồn query Prisma và business logic vào chung file route/controller sẽ biến codebase thành mớ hỗn độn.

### Mô hình 3 lớp (Layered Architecture)
1. **Routes + Validators:** Chỉ định tuyến URL và kiểm tra dữ liệu đầu vào bằng \`Zod\`.
2. **Controllers:** Nhận \`req\`, gọi Service, trả về HTTP status code chuẩn xác.
3. **Services:** Chứa 100% business logic và tương tác với \`PrismaClient\`.

\`\`\`typescript
export const createProduct = asyncHandler(async (req, res) => {
  const product = await productService.create(req.body);
  res.status(201).json({ success: true, data: product });
});
\`\`\`

Áp dụng đúng pattern này giúp bạn dễ dàng viết Unit Test cho Service và giữ cho API luôn sạch sẽ.`,
      tags: ['Node.js', 'TypeScript', 'Architecture', 'Backend'],
      status: PostStatus.PUBLISHED,
      readingTime: 4,
      authorId: admin.id,
      affiliateId: vultr.id,
      publishedAt: new Date(),
    },
  });

  console.log('✅ Seed dữ liệu Kodexi thành công! Admin:', admin.email);
}

main()
  .catch((e) => {
    console.error('❌ Seed thất bại:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
