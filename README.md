# Nova VPS

Website nhận thông tin đặt VPS, yêu cầu khách đăng nhập bằng Google trước khi gửi form. Đơn hàng được gửi đến email vận hành và Telegram để tạo VPS thủ công.

## Cấu hình Google SSO

Copy `.env.example` thành `.env.local` khi chạy local, hoặc thêm các biến tương tự trong Vercel Project Settings → Environment Variables:

```env
AUTH_SECRET=chuoi_ngau_nhien_dai
AUTH_GOOGLE_ID=google_oauth_client_id
AUTH_GOOGLE_SECRET=google_oauth_client_secret
```

Tạo OAuth Client trong Google Cloud Console với callback URLs:

```text
http://localhost:3000/api/auth/callback/google
https://your-domain.vercel.app/api/auth/callback/google
```

Nếu thiếu ba biến `AUTH_*`, endpoint `/api/auth/providers` sẽ trả lỗi cấu hình và đăng nhập Google không thể hoạt động.

## Cấu hình nhận đơn

```env
RESEND_API_KEY=re_xxxxxxxxx
ORDER_EMAIL=you@example.com
TELEGRAM_BOT_TOKEN=123456789:replace_me
TELEGRAM_CHAT_ID=-1001234567890
```

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
