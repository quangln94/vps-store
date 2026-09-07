# Nova VPS

Website nhận thông tin đặt VPS. Khách cần đăng ký và đăng nhập bằng email/mật khẩu trước khi gửi yêu cầu. Đơn hàng được gửi đến email vận hành và Telegram để tạo VPS thủ công.

## Biến môi trường Vercel

```env
AUTH_SECRET=chuoi_ngau_nhien_dai
AUTH_URL=https://vps-store-two.vercel.app
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
RESEND_API_KEY=re_xxxxxxxxx
ORDER_EMAIL=you@example.com
TELEGRAM_BOT_TOKEN=123456789:replace_me
TELEGRAM_CHAT_ID=-1001234567890
```

## Tạo bảng users trong Supabase

Chạy SQL sau trong Supabase SQL Editor. Bảng không bật public access; app dùng service role key ở server để truy vấn.

```sql
create table public.users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  password_hash text not null,
  created_at timestamptz not null default now()
);

alter table public.users enable row level security;
```

Không đưa `SUPABASE_SERVICE_ROLE_KEY` lên GitHub hoặc vào client-side code.

## Google OAuth

Project không còn sử dụng Google OAuth. Auth.js chỉ dùng Credentials Provider với tài khoản lưu trong Supabase.

## Deploy

Import repository `quangln94/vps-store` vào Vercel, thêm các biến môi trường cho Production rồi deploy. Mỗi lần push vào branch `main`, Vercel sẽ tự build lại.
