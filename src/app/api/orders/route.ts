import { NextResponse } from "next/server";
import { auth } from "@/auth";

type OrderPayload = {
  plan?: string;
  billing?: string;
  price?: string;
};

function clean(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Bạn cần đăng nhập trước" }, { status: 401 });
  }

  const body = (await request.json()) as OrderPayload;
  const order = { name: session.user.name?.trim() || "Khách hàng", email: session.user.email, plan: clean(body.plan), billing: clean(body.billing), price: clean(body.price) };

  if (!order.plan) {
    return NextResponse.json({ error: "Thiếu thông tin bắt buộc" }, { status: 400 });
  }

  const emailRecipient = process.env.ORDER_EMAIL;
  const resendKey = process.env.RESEND_API_KEY;
  const telegramToken = process.env.TELEGRAM_BOT_TOKEN;
  const telegramChatId = process.env.TELEGRAM_CHAT_ID;
  const orderText = [
    `ĐƠN YÊU CẦU VPS - ${order.plan}`,
    `Khách hàng: ${order.name}`,
    `Email: ${order.email}`,
    `Chu kỳ: ${order.billing === "annual" ? "Theo năm" : "Theo tháng"} - ${order.price}k/tháng`,
    "Khách không cần điền thêm thông tin. Vui lòng liên hệ theo email tài khoản.",
  ].join("\n");

  if (!resendKey || !emailRecipient || !telegramToken || !telegramChatId) {
    console.error("Missing order notification environment variables");
    return NextResponse.json({ error: "Server chưa được cấu hình nhận đơn" }, { status: 500 });
  }

  const [emailResponse, telegramResponse] = await Promise.all([
    fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Nova VPS <orders@nova.vps>",
        to: [emailRecipient],
        subject: `[Nova VPS] Yêu cầu ${order.plan} từ ${order.name}`,
        text: orderText,
        reply_to: order.email,
      }),
    }),
    fetch(`https://api.telegram.org/bot${telegramToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: telegramChatId, text: orderText }),
    }),
  ]);

  if (!emailResponse.ok || !telegramResponse.ok) {
    console.error("Order notification failed", { emailStatus: emailResponse.status, telegramStatus: telegramResponse.status });
    return NextResponse.json({ error: "Không thể gửi thông báo đơn hàng" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
