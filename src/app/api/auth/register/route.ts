import { NextResponse } from "next/server";
import { createUser, findUserByEmail } from "@/lib/users";

export async function POST(request: Request) {
  const body = (await request.json()) as { name?: string; email?: string; password?: string };
  const name = body.name?.trim() ?? "";
  const email = body.email?.trim().toLowerCase() ?? "";
  const password = body.password ?? "";

  if (name.length < 2 || !email.includes("@") || password.length < 6) {
    return NextResponse.json({ error: "Vui lòng nhập tên, email hợp lệ và mật khẩu từ 6 ký tự" }, { status: 400 });
  }

  try {
    if (await findUserByEmail(email)) return NextResponse.json({ error: "Email này đã được đăng ký" }, { status: 409 });
    await createUser(name, email, password);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Registration failed", error);
    return NextResponse.json({ error: "Không thể tạo tài khoản lúc này" }, { status: 500 });
  }
}
