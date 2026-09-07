"use client";

import { useState } from "react";
import { signIn, signOut, useSession } from "next-auth/react";

const plans = [
  { name: "Nano", cpu: "1 vCPU", ram: "2 GB", storage: "40 GB NVMe", price: 49, tag: "Cho dự án nhỏ" },
  { name: "Core", cpu: "2 vCPU", ram: "4 GB", storage: "80 GB NVMe", price: 99, tag: "Phổ biến nhất", featured: true },
  { name: "Scale", cpu: "4 vCPU", ram: "8 GB", storage: "160 GB NVMe", price: 199, tag: "Cho team đang lớn" },
];

export default function Home() {
  const [selected, setSelected] = useState("Core");
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");
  const [menuOpen, setMenuOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authError, setAuthError] = useState("");
  const [orderOpen, setOrderOpen] = useState(false);
  const [orderState, setOrderState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const { data: session } = useSession();
  const plan = plans.find((item) => item.name === selected) ?? plans[1];
  const price = billing === "annual" ? Math.round(plan.price * 0.8) : plan.price;

  async function authenticate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthError("");
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    if (authMode === "register") {
      const response = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: values.name, email: values.email, password: values.password }) });
      if (!response.ok) { setAuthError((await response.json()).error ?? "Không thể đăng ký"); return; }
    }
    const result = await signIn("credentials", { email: values.email, password: values.password, redirect: false });
    if (result?.error) { setAuthError("Email hoặc mật khẩu không đúng"); return; }
    setAuthOpen(false);
    setOrderOpen(false);
    setOrderState("idle");
  }

  async function submitOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setOrderState("loading");
    const response = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ plan: plan.name, billing, price }) });
    setOrderState(response.ok ? "success" : "error");
  }

  function buy() {
    if (!session?.user) { setAuthMode("login"); setAuthOpen(true); return; }
    setOrderState("loading");
    void fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ plan: plan.name, billing, price }) })
      .then((response) => {
        if (!response.ok) throw new Error("order failed");
        setOrderState("success");
        setOrderOpen(true);
      })
      .catch(() => {
        setOrderState("error");
        window.alert("Chưa gửi được yêu cầu. Vui lòng thử lại sau.");
      });
  }

  return <main>
    <nav className="nav shell"><a className="brand" href="#top"><span className="brand-mark">N</span><span>NOVA<span className="brand-dot">.</span>VPS</span></a><div className={`nav-links ${menuOpen ? "is-open" : ""}`}><a href="#plans">Bảng giá</a><a href="#features">Vì sao Nova</a><a href="#faq">FAQ</a></div>{session?.user ? <div className="account-menu"><span className="account-avatar">{(session.user.name ?? session.user.email ?? "N").slice(0, 1).toUpperCase()}</span><span className="account-name">{session.user.name ?? session.user.email}</span><button type="button" onClick={() => signOut()}>Đăng xuất</button></div> : <button type="button" className="nav-login" onClick={() => { setAuthMode("login"); setAuthOpen(true); }}>Đăng nhập <span>↗</span></button>}<button className="menu-button" aria-label="Mở menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? "×" : "☰"}</button></nav>

    <section className="hero shell" id="top"><div className="hero-copy"><div className="eyebrow"><span className="pulse" /> VPS thế hệ mới · Hà Nội / TP.HCM</div><h1>Server mạnh.<br /><em>Ý tưởng bay xa.</em></h1><p className="hero-lede">Hạ tầng VPS hiệu suất cao cho những người đang xây điều quan trọng. Nhanh, rõ ràng, không phí ẩn.</p><div className="hero-actions"><a className="button button-primary" href="#plans">Chọn server <span>↘</span></a><a className="text-link" href="#features">Tìm hiểu thêm <span>↗</span></a></div></div><div className="terminal-art"><div className="terminal-top"><span className="window-dots"><i /><i /><i /></span><span>nova-console / production</span><span className="live-chip">● LIVE</span></div><div className="terminal-body"><div className="terminal-side"><span className="active-side">⌘</span><span>▦</span><span>◈</span><span>⚙</span></div><div className="terminal-main"><div className="server-name"><span className="status-dot" />nova-core-01 <small>Vietnam / 2 vCPU</small></div><div className="metric-grid"><div><small>CPU USAGE</small><strong>23.4<span>%</span></strong><div className="chart-line" /></div><div><small>MEMORY</small><strong>1.8<span> / 4 GB</span></strong><div className="chart-line orange" /></div></div><div className="terminal-log"><p><b>$</b> nova deploy --production</p><p className="muted">→ Provisioning secure instance...</p><p className="success">✓ Instance ready in 00:28.14</p></div></div></div></div></section>
    <section className="ticker"><div className="ticker-track"><span>NVMe STORAGE</span><b>✳</b><span>99.99% UPTIME</span><b>✳</b><span>ROOT ACCESS</span><b>✳</b><span>VIETNAM REGION</span><b>✳</b><span>NVMe STORAGE</span></div></section>

    <section className="plans-section shell" id="plans"><div className="section-heading"><div><div className="eyebrow">/ cấu hình phù hợp</div><h2>Bắt đầu nhỏ.<br /><em>Mở rộng không giới hạn.</em></h2></div><div className="billing"><button className={billing === "monthly" ? "selected" : ""} onClick={() => setBilling("monthly")}>Theo tháng</button><button className={billing === "annual" ? "selected" : ""} onClick={() => setBilling("annual")}>Theo năm <b>-20%</b></button></div></div><div className="plan-grid">{plans.map((item) => <article className={`plan-card ${item.featured ? "featured" : ""}`} key={item.name} onClick={() => setSelected(item.name)}><div className="plan-top"><span className="plan-tag">{item.tag}</span>{item.featured && <span className="recommended">ĐỀ XUẤT</span>}</div><h3>{item.name}</h3><p className="plan-desc">VPS {item.name.toLowerCase()} cho mọi workload.</p><div className="price"><strong>{billing === "annual" ? Math.round(item.price * 0.8) : item.price}<small>k</small></strong><span>/ tháng</span></div><div className="specs"><span><b>◉</b>{item.cpu}</span><span><b>◒</b>{item.ram} RAM</span><span><b>▣</b>{item.storage}</span></div><button type="button" className={`plan-button ${selected === item.name ? "active" : ""}`} onClick={(event) => { event.stopPropagation(); setSelected(item.name); }}>{selected === item.name ? "Đang chọn" : "Chọn gói này"}<span>↗</span></button></article>)}</div><div className="checkout-bar"><div><span className="checkout-label">GÓI ĐANG CHỌN</span><strong>{plan.name} <span>·</span> {plan.cpu} / {plan.ram}</strong></div><div className="checkout-price"><span>{price}k / tháng</span><button type="button" className="button button-primary" onClick={buy}>Gửi thông tin <span>→</span></button></div></div></section>

    <section className="features-section" id="features"><div className="shell"><div className="section-heading feature-heading"><div><div className="eyebrow">/ cách nova hoạt động</div><h2>Không chỉ là<br /><em>một cái máy chủ.</em></h2></div><p>Hạ tầng đủ tốt để biến ý tưởng thành thứ chạy được. Nova lo phần còn lại.</p></div><div className="feature-grid"><div className="feature-item"><span className="feature-number">01</span><h3>Triển khai trong 30 giây</h3><p>Chọn cấu hình, gửi thông tin, server sẵn sàng trước khi bạn kịp pha cà phê.</p></div><div className="feature-item"><span className="feature-number">02</span><h3>Hạ tầng tại Việt Nam</h3><p>Độ trễ thấp, dữ liệu gần người dùng và hỗ trợ bằng tiếng Việt.</p></div><div className="feature-item"><span className="feature-number">03</span><h3>Toàn quyền kiểm soát</h3><p>SSH root, snapshot, firewall và quyền nâng cấp theo nhu cầu.</p></div></div></div></section>
    <section className="faq-section shell" id="faq"><div className="eyebrow">/ câu hỏi thường gặp</div><div className="faq-layout"><h2>Có câu hỏi?<br /><em>Nói chuyện với tụi mình.</em></h2><div className="faq-list"><details open><summary>Nova VPS phù hợp với ai? <span>+</span></summary><p>Từ landing page, API, website thương mại điện tử đến môi trường staging cho team.</p></details><details><summary>Tôi có được quyền root không? <span>+</span></summary><p>Có. Mỗi VPS đi kèm quyền SSH root đầy đủ và IPv4 riêng.</p></details><details><summary>Có thể hủy bất cứ lúc nào không? <span>+</span></summary><p>Có, không khóa hợp đồng. Bạn chỉ thanh toán cho thời gian đã sử dụng.</p></details></div></div></section>
    <footer className="footer shell" id="contact"><a className="brand" href="#top"><span className="brand-mark">N</span><span>NOVA<span className="brand-dot">.</span>VPS</span></a><p>Hạ tầng tử tế cho người đang xây tương lai.</p><div className="footer-links"><a href="mailto:hello@nova.vps">hello@nova.vps ↗</a><a href="#plans">Bảng giá</a><a href="#faq">Trợ giúp</a></div><small>© 2024 Nova VPS. Made for builders.</small></footer>

    {authOpen && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setAuthOpen(false); }}><section className="order-modal auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title"><button className="modal-close" type="button" onClick={() => setAuthOpen(false)}>×</button><div className="auth-badge">N</div><div className="eyebrow">/ tài khoản Nova</div><h2 id="auth-title">{authMode === "login" ? <>Đăng nhập để<br /><em>mua VPS.</em></> : <>Tạo tài khoản<br /><em>để bắt đầu.</em></>}</h2><p className="modal-lede">{authMode === "login" ? "Đăng nhập bằng email và mật khẩu để gửi yêu cầu tạo VPS." : "Tạo tài khoản Nova miễn phí để gửi yêu cầu tạo VPS."}</p><form className="order-form" onSubmit={authenticate}>{authMode === "register" && <label>Họ và tên<input required name="name" placeholder="Nguyễn Văn A" /></label>}<label>Email<input required type="email" name="email" placeholder="you@company.com" /></label><label>Mật khẩu<input required minLength={6} type="password" name="password" placeholder="Tối thiểu 6 ký tự" /></label>{authError && <p className="form-error">{authError}</p>}<button className="button button-primary form-submit">{authMode === "login" ? "Đăng nhập và tiếp tục →" : "Đăng ký và tiếp tục →"}</button><small>{authMode === "login" ? "Chưa có tài khoản?" : "Đã có tài khoản?"} <button type="button" className="auth-switch" onClick={() => { setAuthMode(authMode === "login" ? "register" : "login"); setAuthError(""); }}>{authMode === "login" ? "Đăng ký ngay" : "Đăng nhập"}</button></small></form></section></div>}
    {orderOpen && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setOrderOpen(false); }}><section className="order-modal" role="dialog" aria-modal="true"><button className="modal-close" type="button" onClick={() => setOrderOpen(false)}>×</button>{orderState === "success" ? <div className="order-success"><span className="success-icon">✓</span><div className="eyebrow">Đã nhận thông tin</div><h2>Nova sẽ liên hệ<br /><em>với bạn ngay.</em></h2><p>Yêu cầu gói {plan.name} đã được gửi. Đội ngũ sẽ tạo VPS thủ công và gửi thông tin truy cập lại cho bạn.</p><button type="button" className="button button-primary" onClick={() => setOrderOpen(false)}>Đã hiểu</button></div> : <><div className="eyebrow">/ yêu cầu tạo VPS</div><h2>Gửi thông tin<br /><em>để bắt đầu.</em></h2><p className="modal-lede">Không thanh toán online. Đội ngũ Nova sẽ xác nhận và tạo VPS thủ công.</p><form className="order-form" onSubmit={submitOrder}><input type="hidden" name="plan" value={plan.name} /><input type="hidden" name="billing" value={billing} /><input type="hidden" name="price" value={price} /><label>Họ và tên<input required name="name" defaultValue={session?.user?.name ?? ""} /></label><label>Email<input required type="email" name="email" defaultValue={session?.user?.email ?? ""} /></label><label>Telegram username<input required name="telegram" placeholder="@username" /></label><label>Số điện thoại<input required name="phone" placeholder="09xx xxx xxx" /></label><label>Ghi chú thêm<textarea name="note" rows={3} /></label>{orderState === "error" && <p className="form-error">Chưa gửi được thông tin. Vui lòng thử lại.</p>}<button className="button button-primary form-submit" disabled={orderState === "loading"}>{orderState === "loading" ? "Đang gửi..." : "Gửi yêu cầu tạo VPS →"}</button></form></>}</section></div>}
  </main>;
}
