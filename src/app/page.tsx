"use client";

import { useState } from "react";
import { signIn, signOut, useSession } from "next-auth/react";

const plans = [
  { name: "Nano", cpu: "1 vCPU", ram: "2 GB", storage: "40 GB NVMe", price: 49, tag: "Cho dự án nhỏ" },
  { name: "Core", cpu: "2 vCPU", ram: "4 GB", storage: "80 GB NVMe", price: 99, tag: "Phổ biến nhất", featured: true },
  { name: "Scale", cpu: "4 vCPU", ram: "8 GB", storage: "160 GB NVMe", price: 199, tag: "Cho team đang lớn" },
];

const features = [
  ["01", "Triển khai trong 30 giây", "Chọn cấu hình, thanh toán, server sẵn sàng trước khi bạn kịp pha cà phê."],
  ["02", "Hạ tầng tại Việt Nam", "Độ trễ thấp, dữ liệu gần người dùng và luôn có đội ngũ hỗ trợ bằng tiếng Việt."],
  ["03", "Bạn toàn quyền kiểm soát", "SSH root, snapshot, firewall và quyền nâng cấp. Không có lớp trung gian khó chịu."],
];

export default function Home() {
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");
  const [selected, setSelected] = useState("Core");
  const [menuOpen, setMenuOpen] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [submitState, setSubmitState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const { data: session } = useSession();
  const sessionUser = session?.user;
  const currentPlan = plans.find((plan) => plan.name === selected) ?? plans[1];
  const price = billing === "annual" ? Math.round(currentPlan.price * 0.8) : currentPlan.price;

  function openPurchase() {
    if (!sessionUser) {
      setAuthOpen(true);
      return;
    }
    setOrderOpen(true);
    setSubmitState("idle");
  }

  async function handleOrderSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitState("loading");
    const formData = new FormData(event.currentTarget);
    const payload = Object.fromEntries(formData.entries());

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Order request failed");
      setSubmitState("success");
      event.currentTarget.reset();
    } catch {
      setSubmitState("error");
    }
  }

  return (
    <main>
      <nav className="nav shell">
        <a className="brand" href="#top" aria-label="NOVA VPS trang chủ"><span className="brand-mark">N</span><span>NOVA<span className="brand-dot">.</span>VPS</span></a>
        <div className={`nav-links ${menuOpen ? "is-open" : ""}`}><a href="#plans">Bảng giá</a><a href="#features">Vì sao Nova</a><a href="#faq">FAQ</a></div>
        {sessionUser ? <div className="account-menu"><span className="account-avatar">{(sessionUser.name ?? sessionUser.email ?? "N").slice(0, 1).toUpperCase()}</span><span className="account-name">{sessionUser.name ?? sessionUser.email}</span><button type="button" onClick={() => signOut()}>Đăng xuất</button></div> : <button type="button" className="nav-login" onClick={() => setAuthOpen(true)}>Đăng nhập <span>↗</span></button>}
        <button className="menu-button" aria-label="Mở menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? "×" : "☰"}</button>
      </nav>

      <section className="hero shell" id="top">
        <div className="hero-copy"><div className="eyebrow"><span className="pulse" /> VPS thế hệ mới · Hà Nội / TP.HCM</div><h1>Server mạnh.<br /><em>Ý tưởng bay xa.</em></h1><p className="hero-lede">Hạ tầng VPS hiệu suất cao cho những người đang xây điều quan trọng. Nhanh, rõ ràng, không phí ẩn.</p><div className="hero-actions"><a className="button button-primary" href="#plans">Chọn server <span>↘</span></a><a className="text-link" href="#features">Tìm hiểu thêm <span>↗</span></a></div><div className="trust-row"><div className="avatars"><span>TL</span><span>MN</span><span>JK</span></div><span>Được tin dùng bởi <strong>2,400+</strong> builders</span></div></div>
        <div className="terminal-art" aria-label="Bảng điều khiển server minh họa"><div className="terminal-top"><span className="window-dots"><i /><i /><i /></span><span>nova-console / production</span><span className="live-chip">● LIVE</span></div><div className="terminal-body"><div className="terminal-side"><span className="active-side">⌘</span><span>▦</span><span>◈</span><span>⚙</span></div><div className="terminal-main"><div className="server-name"><span className="status-dot" />nova-core-01 <small>Singapore / 2 vCPU</small></div><div className="metric-grid"><div><small>CPU USAGE</small><strong>23.4<span>%</span></strong><div className="chart-line cyan" /></div><div><small>MEMORY</small><strong>1.8<span> / 4 GB</span></strong><div className="chart-line orange" /></div></div><div className="terminal-log"><p><b>$</b> nova deploy --production</p><p className="muted">→ Provisioning secure instance...</p><p className="success">✓ Instance ready in 00:28.14</p><p><b>$</b> <span className="cursor" /></p></div></div></div></div>
        <div className="hero-stamp"><span>99.99%</span><small>UPTIME<br />GUARANTEE</small></div>
      </section>

      <section className="ticker"><div className="ticker-track"><span>NVMe STORAGE</span><b>✳</b><span>99.99% UPTIME</span><b>✳</b><span>ROOT ACCESS</span><b>✳</b><span>VIETNAM REGION</span><b>✳</b><span>NVMe STORAGE</span><b>✳</b><span>99.99% UPTIME</span></div></section>

      <section className="plans-section shell" id="plans"><div className="section-heading"><div><div className="eyebrow">/ cấu hình phù hợp</div><h2>Bắt đầu nhỏ.<br /><em>Mở rộng không giới hạn.</em></h2></div><div className="billing"><button className={billing === "monthly" ? "selected" : ""} onClick={() => setBilling("monthly")}>Theo tháng</button><button className={billing === "annual" ? "selected" : ""} onClick={() => setBilling("annual")}>Theo năm <b>-20%</b></button></div></div><div className="plan-grid">{plans.map((plan) => <article className={`plan-card ${plan.featured ? "featured" : ""}`} key={plan.name} onClick={() => setSelected(plan.name)}><div className="plan-top"><span className="plan-tag">{plan.tag}</span>{plan.featured && <span className="recommended">ĐỀ XUẤT</span>}</div><h3>{plan.name}</h3><p className="plan-desc">VPS {plan.name.toLowerCase()} cho mọi workload.</p><div className="price"><strong>{billing === "annual" ? Math.round(plan.price * 0.8) : plan.price}<small>k</small></strong><span>/ tháng</span></div><div className="specs"><span><b>◉</b>{plan.cpu}</span><span><b>◒</b>{plan.ram} RAM</span><span><b>▣</b>{plan.storage}</span></div><button className={`plan-button ${selected === plan.name ? "active" : ""}`} onClick={(event) => { event.stopPropagation(); setSelected(plan.name); }}>{selected === plan.name ? "Đang chọn" : "Chọn gói này"}<span>↗</span></button></article>)}</div><div className="checkout-bar"><div><span className="checkout-label">GÓI ĐANG CHỌN</span><strong>{currentPlan.name} <span>·</span> {currentPlan.cpu} / {currentPlan.ram}</strong></div><div className="checkout-price"><span>{price}k / tháng</span><button type="button" className="button button-primary" onClick={openPurchase}>Gửi thông tin <span>→</span></button></div></div></section>

      <section className="features-section" id="features"><div className="shell"><div className="section-heading feature-heading"><div><div className="eyebrow">/ cách nova hoạt động</div><h2>Không chỉ là<br /><em>một cái máy chủ.</em></h2></div><p>Thứ bạn cần là một nền tảng đủ tốt để biến ý tưởng thành thứ chạy được. Nova lo phần còn lại.</p></div><div className="feature-grid">{features.map(([number, title, description]) => <div className="feature-item" key={number}><span className="feature-number">{number}</span><h3>{title}</h3><p>{description}</p><span className="feature-arrow">↗</span></div>)}</div></div></section>

      <section className="faq-section shell" id="faq"><div className="eyebrow">/ câu hỏi thường gặp</div><div className="faq-layout"><h2>Có câu hỏi?<br /><em>Nói chuyện với tụi mình.</em></h2><div className="faq-list"><details open><summary>Nova VPS phù hợp với ai? <span>+</span></summary><p>Từ landing page, API, website thương mại điện tử đến môi trường staging cho team. Bạn có thể bắt đầu với Nano và nâng cấp bất cứ lúc nào.</p></details><details><summary>Tôi có được quyền root không? <span>+</span></summary><p>Có. Mỗi VPS đi kèm quyền SSH root đầy đủ và IPv4 riêng.</p></details><details><summary>Có thể hủy bất cứ lúc nào không? <span>+</span></summary><p>Có, không khóa hợp đồng. Bạn chỉ thanh toán cho thời gian đã sử dụng.</p></details></div></div></section>

      <footer className="footer shell" id="contact"><a className="brand" href="#top"><span className="brand-mark">N</span><span>NOVA<span className="brand-dot">.</span>VPS</span></a><p>Hạ tầng tử tế cho người đang xây tương lai.</p><div className="footer-links"><a href="mailto:hello@nova.vps">hello@nova.vps ↗</a><a href="#plans">Bảng giá</a><a href="#faq">Trợ giúp</a></div><small>© 2024 Nova VPS. Made for builders.</small></footer>
      {authOpen && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setAuthOpen(false); }}><section className="order-modal auth-modal" role="dialog" aria-modal="true" aria-labelledby="login-title"><button className="modal-close" type="button" aria-label="Đóng" onClick={() => setAuthOpen(false)}>×</button><div className="auth-badge">G</div><div className="eyebrow">/ tài khoản Nova</div><h2 id="login-title">Đăng nhập để<br /><em>mua VPS.</em></h2><p className="modal-lede">Đăng nhập bằng Google để gửi yêu cầu tạo VPS và theo dõi thông tin liên hệ của bạn.</p><button type="button" className="google-button" onClick={() => signIn("google", { callbackUrl: window.location.origin })}><span className="google-logo">G</span>Tiếp tục với Google</button><small className="auth-note">Nova không lưu mật khẩu. Bạn sẽ được chuyển đến Google để xác thực an toàn.</small></section></div>}
      {orderOpen && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setOrderOpen(false); }}><section className="order-modal" role="dialog" aria-modal="true" aria-labelledby="order-title"><button className="modal-close" type="button" aria-label="Đóng" onClick={() => setOrderOpen(false)}>×</button>{submitState === "success" ? <div className="order-success"><span className="success-icon">✓</span><div className="eyebrow">Đã nhận thông tin</div><h2>Nova sẽ liên hệ<br /><em>với bạn ngay.</em></h2><p>Thông tin gói {currentPlan.name} đã được gửi đến đội ngũ vận hành qua email và Telegram. VPS sẽ được tạo thủ công và gửi thông tin truy cập cho bạn.</p><button type="button" className="button button-primary" onClick={() => setOrderOpen(false)}>Đã hiểu</button></div> : <><div className="eyebrow">/ yêu cầu tạo VPS</div><h2 id="order-title">Gửi thông tin<br /><em>để bắt đầu.</em></h2><p className="modal-lede">Không thanh toán online. Đội ngũ Nova sẽ xác nhận, tạo VPS thủ công và gửi thông tin truy cập cho bạn.</p><form className="order-form" onSubmit={handleOrderSubmit}><input type="hidden" name="plan" value={currentPlan.name} /><input type="hidden" name="billing" value={billing} /><input type="hidden" name="price" value={price} /><label>Họ và tên<input required name="name" defaultValue={sessionUser?.name ?? ""} placeholder="Nguyễn Văn A" /></label><label>Email nhận thông tin<input required type="email" name="email" defaultValue={sessionUser?.email ?? ""} placeholder="you@company.com" /></label><div className="form-row"><label>Telegram username<input required name="telegram" placeholder="@username" /></label><label>Số điện thoại<input required name="phone" placeholder="09xx xxx xxx" /></label></div><label>Ghi chú thêm <span>(không bắt buộc)</span><textarea name="note" rows={3} placeholder="Bạn muốn cài hệ điều hành, panel hoặc phần mềm gì?" /></label>{submitState === "error" && <p className="form-error">Chưa gửi được thông tin. Vui lòng thử lại hoặc email trực tiếp cho hello@nova.vps.</p>}<button className="button button-primary form-submit" disabled={submitState === "loading"}>{submitState === "loading" ? "Đang gửi..." : "Gửi yêu cầu tạo VPS →"}</button><small>Bằng cách gửi form, bạn đồng ý để Nova liên hệ về yêu cầu VPS này.</small></form></>}</section></div>}
    </main>
  );
}
