import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { supabase } from "../lib/supabase.js";
import { copy } from "../translations.js";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function appRedirectUrl(path) {
  const appBase = new URL(import.meta.env.BASE_URL, window.location.origin);
  return new URL(String(path).replace(/^\/+/, ""), appBase).toString();
}

function normalizePhoneDigits(value) {
  return [...value].flatMap((char) => {
    const code = char.charCodeAt(0);
    if (code >= 48 && code <= 57) return [char];
    if (code >= 0x0660 && code <= 0x0669) return [String(code - 0x0660)];
    if (code >= 0x06f0 && code <= 0x06f9) return [String(code - 0x06f0)];
    return [];
  }).join("").slice(0, 18);
}
const governorates = [
  { id: "cairo", ar: "القاهرة", en: "Cairo", fee: 100 },
  { id: "giza", ar: "الجيزة", en: "Giza", fee: 100 },
  { id: "alexandria", ar: "الإسكندرية", en: "Alexandria", fee: 150 },
  { id: "qalyubia", ar: "القليوبية", en: "Qalyubia", fee: 150 },
  { id: "sharqia", ar: "الشرقية", en: "Sharqia", fee: 150 },
  { id: "dakahlia", ar: "الدقهلية", en: "Dakahlia", fee: 150 },
  { id: "beheira", ar: "البحيرة", en: "Beheira", fee: 150 },
  { id: "gharbia", ar: "الغربية", en: "Gharbia", fee: 150 },
  { id: "monufia", ar: "المنوفية", en: "Monufia", fee: 150 },
  { id: "kafr-el-sheikh", ar: "كفر الشيخ", en: "Kafr El Sheikh", fee: 150 },
  { id: "damietta", ar: "دمياط", en: "Damietta", fee: 150 },
  { id: "port-said", ar: "بورسعيد", en: "Port Said", fee: 150 },
  { id: "ismailia", ar: "الإسماعيلية", en: "Ismailia", fee: 150 },
  { id: "suez", ar: "السويس", en: "Suez", fee: 150 },
  { id: "north-sinai", ar: "شمال سيناء", en: "North Sinai", fee: 150 },
  { id: "south-sinai", ar: "جنوب سيناء", en: "South Sinai", fee: 150 },
  { id: "fayoum", ar: "الفيوم", en: "Fayoum", fee: 150 },
  { id: "beni-suef", ar: "بني سويف", en: "Beni Suef", fee: 150 },
  { id: "minya", ar: "المنيا", en: "Minya", fee: 150 },
  { id: "asyut", ar: "أسيوط", en: "Asyut", fee: 150 },
  { id: "sohag", ar: "سوهاج", en: "Sohag", fee: 150 },
  { id: "qena", ar: "قنا", en: "Qena", fee: 150 },
  { id: "luxor", ar: "الأقصر", en: "Luxor", fee: 150 },
  { id: "aswan", ar: "أسوان", en: "Aswan", fee: 150 },
  { id: "red-sea", ar: "البحر الأحمر", en: "Red Sea", fee: 150 },
  { id: "new-valley", ar: "الوادي الجديد", en: "New Valley", fee: 150 },
  { id: "matruh", ar: "مطروح", en: "Matruh", fee: 150 }
];

function AuthFrame({ lang, eyebrow, title, children }) {
  return <main className="auth-shell"><section className="auth-card"><Link className="auth-back" to="/">← {lang === "ar" ? "العودة للمتجر" : "Back to store"}</Link><span className="auth-eyebrow">{eyebrow}</span><h1>{title}</h1>{children}</section></main>;
}

function AuthNotice({ lang }) {
  return <div className="auth-notice" role="status">{copy[lang].authSetupRequired}<code>.env.local</code></div>;
}

function AuthError({ message }) {
  return message ? <p className="auth-error" role="alert">{message}</p> : null;
}

export function LoginPage({ lang }) {
  const t = copy[lang];
  const { user, configured } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) {
    const from = location.state?.from;
    return <Navigate to={from ? `${from.pathname}${from.search ?? ""}${from.hash ?? ""}` : "/account"} replace/>;
  }

  async function submit(event) {
    event.preventDefault(); setMessage("");
    const nextErrors = {};
    if (!emailPattern.test(email.trim())) nextErrors.email = t.validationEmail;
    if (password.length < 8) nextErrors.password = t.validationPassword;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    if (!configured) { setMessage(t.authSetupRequired); return; }
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) { setMessage(t.authInvalidCredentials); return; }
    const from = location.state?.from;
    navigate(from ? `${from.pathname}${from.search ?? ""}${from.hash ?? ""}` : "/account", { replace: true });
  }

  return <AuthFrame lang={lang} eyebrow="SOUL · YOUR ACCOUNT" title={t.loginTitle}>
    {!configured && <AuthNotice lang={lang}/>}<AuthError message={message}/>
    <form className="auth-form" onSubmit={submit} noValidate>
      <label>{t.emailLabel}<input type="email" autoComplete="email" value={email} onChange={(event)=>setEmail(event.target.value)} aria-invalid={Boolean(errors.email)}/>{errors.email && <small>{errors.email}</small>}</label>
      <label>{t.passwordLabel}<input type="password" autoComplete="current-password" value={password} onChange={(event)=>setPassword(event.target.value)} aria-invalid={Boolean(errors.password)}/>{errors.password && <small>{errors.password}</small>}</label>
      <Link className="auth-inline-link" to="/forgot-password">{t.forgotPassword}</Link>
      <button className="auth-submit" type="submit" disabled={busy}>{busy ? t.authPleaseWait : t.loginAction}</button>
    </form>
    <p className="auth-switch">{t.noAccount} <Link to="/signup" state={location.state}>{t.signupAction}</Link></p>
  </AuthFrame>;
}

export function SignupPage({ lang }) {
  const t = copy[lang];
  const { user, configured } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  if (user) {
    const from = location.state?.from;
    return <Navigate to={from ? `${from.pathname}${from.search ?? ""}${from.hash ?? ""}` : "/account"} replace/>;
  }

  async function submit(event) {
    event.preventDefault(); setMessage(""); setSuccess(false);
    const nextErrors = {};
    if (name.trim().length < 2) nextErrors.name = t.validationName;
    if (!emailPattern.test(email.trim())) nextErrors.email = t.validationEmail;
    if (password.length < 8) nextErrors.password = t.validationPassword;
    if (confirm !== password) nextErrors.confirm = t.validationConfirm;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    if (!configured) { setMessage(t.authSetupRequired); return; }
    setBusy(true);
    const from = location.state?.from;
    const destination = from ? `${from.pathname}${from.search ?? ""}${from.hash ?? ""}` : "/account";
    const { data, error } = await supabase.auth.signUp({ email: email.trim(), password, options: { data: { full_name: name.trim() }, emailRedirectTo: appRedirectUrl(destination) } });
    setBusy(false);
    if (error) {
      setMessage(error.code === "over_email_send_rate_limit" ? t.authSignupRateLimitError : t.authSignupError);
      return;
    }
    if (data.session) navigate(destination, { replace: true });
    else setSuccess(true);
  }

  return <AuthFrame lang={lang} eyebrow="SOUL · JOIN US" title={t.signupTitle}>
    {!configured && <AuthNotice lang={lang}/>}<AuthError message={message}/>{success && <p className="auth-success" role="status">{t.signupCheckEmail}</p>}
    <form className="auth-form" onSubmit={submit} noValidate>
      <label>{t.nameLabel}<input autoComplete="name" value={name} onChange={(event)=>setName(event.target.value)} aria-invalid={Boolean(errors.name)}/>{errors.name && <small>{errors.name}</small>}</label>
      <label>{t.emailLabel}<input type="email" autoComplete="email" value={email} onChange={(event)=>setEmail(event.target.value)} aria-invalid={Boolean(errors.email)}/>{errors.email && <small>{errors.email}</small>}</label>
      <label>{t.passwordLabel}<input type="password" autoComplete="new-password" value={password} onChange={(event)=>setPassword(event.target.value)} aria-invalid={Boolean(errors.password)}/>{errors.password && <small>{errors.password}</small>}</label>
      <label>{t.confirmPassword}<input type="password" autoComplete="new-password" value={confirm} onChange={(event)=>setConfirm(event.target.value)} aria-invalid={Boolean(errors.confirm)}/>{errors.confirm && <small>{errors.confirm}</small>}</label>
      <button className="auth-submit" type="submit" disabled={busy}>{busy ? t.authPleaseWait : t.signupAction}</button>
    </form>
    <p className="auth-switch">{t.haveAccount} <Link to="/login">{t.loginAction}</Link></p>
  </AuthFrame>;
}

export function ForgotPasswordPage({ lang }) {
  const t = copy[lang];
  const { configured } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault(); setError(""); setSuccess(false);
    if (!emailPattern.test(email.trim())) { setError(t.validationEmail); return; }
    if (!configured) { setError(t.authSetupRequired); return; }
    setBusy(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: appRedirectUrl("/reset-password") });
    setBusy(false);
    if (resetError) {
      setError(resetError.code === "over_email_send_rate_limit" ? t.authResetRateLimitError : t.authResetError);
    } else setSuccess(true);
  }
  return <AuthFrame lang={lang} eyebrow="SOUL · ACCOUNT RECOVERY" title={t.forgotPassword}><AuthError message={error}/>{success && <p className="auth-success" role="status">{t.resetCheckEmail}</p>}
    <form className="auth-form" onSubmit={submit} noValidate><label>{t.emailLabel}<input type="email" autoComplete="email" value={email} onChange={(event)=>setEmail(event.target.value)}/></label><button className="auth-submit" disabled={busy}>{busy ? t.authPleaseWait : t.sendResetLink}</button></form>
    <p className="auth-switch"><Link to="/login">{t.backToLogin}</Link></p></AuthFrame>;
}

export function ResetPasswordPage({ lang }) {
  const t = copy[lang];
  const { user, loading, configured } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault(); setError("");
    if (password.length < 8) { setError(t.validationPassword); return; }
    if (password !== confirm) { setError(t.validationConfirm); return; }
    setBusy(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) setError(t.authResetError); else navigate("/account", { replace: true });
  }
  if (loading) return <main className="auth-shell"><div className="auth-card auth-loading">{t.authLoading}</div></main>;
  if (!configured || !user) return <AuthFrame lang={lang} eyebrow="SOUL · ACCOUNT RECOVERY" title={t.resetInvalid}><AuthError message={t.resetInvalidText}/><p className="auth-switch"><Link to="/forgot-password">{t.sendResetLink}</Link></p></AuthFrame>;
  return <AuthFrame lang={lang} eyebrow="SOUL · ACCOUNT RECOVERY" title={t.resetTitle}><AuthError message={error}/><form className="auth-form" onSubmit={submit} noValidate><label>{t.newPassword}<input type="password" autoComplete="new-password" value={password} onChange={(event)=>setPassword(event.target.value)}/></label><label>{t.confirmPassword}<input type="password" autoComplete="new-password" value={confirm} onChange={(event)=>setConfirm(event.target.value)}/></label><button className="auth-submit" disabled={busy}>{busy ? t.authPleaseWait : t.savePassword}</button></form></AuthFrame>;
}

export function AccountPage({ lang, onLogout }) {
  const { user } = useAuth();
  const t = copy[lang];
  return <main className="auth-shell"><section className="auth-card account-card"><span className="auth-eyebrow">SOUL · MY ACCOUNT</span><h1>{t.accountTitle}</h1><p className="account-email">{user?.user_metadata?.full_name || user?.email}</p><p>{user?.email}</p><div className="account-actions"><Link className="auth-secondary account-link" to="/my-orders">طلباتي</Link>{user?.app_metadata?.role === "admin" && <Link className="auth-secondary account-link" to="/admin">إدارة الطلبات</Link>}<button type="button" className="auth-secondary" onClick={onLogout}>{t.logout}</button></div></section></main>;
}

const orderStatusLabels = {
  awaiting_deposit: "بانتظار تأكيد العربون",
  deposit_received: "تم استلام العربون",
  preparing: "قيد التجهيز",
  shipped: "تم الشحن",
  delivered: "تم التسليم",
  cancelled: "ملغي"
};

export function AdminOrdersPage({ lang }) {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState("");
  const [assigning, setAssigning] = useState("");
  const [assignEmails, setAssignEmails] = useState({});
  const [assignMessages, setAssignMessages] = useState({});
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [reloadKey, setReloadKey] = useState(0);
  const isOwner = user?.app_metadata?.role === "admin";

  useEffect(() => {
    if (!isOwner || !supabase) { setLoading(false); return; }
    let active = true;
    supabase.from("orders").select("*").order("created_at", { ascending: false }).then(({ data, error: queryError }) => {
      if (!active) return;
      if (queryError) setError("تعذر تحميل الطلبات. تحقق من اتصال قاعدة البيانات.");
      else setOrders(data || []);
      setLoading(false);
    });
    return () => { active = false; };
  }, [isOwner, reloadKey]);

  async function setStatus(orderId, status) {
    setUpdating(orderId); setError("");
    const { error: updateError } = await supabase.from("orders").update({ status }).eq("id", orderId);
    if (updateError) setError("تعذر تحديث حالة الطلب.");
    else setOrders((current) => current.map((order) => order.id === orderId ? { ...order, status } : order));
    setUpdating("");
  }

  async function assignOrder(order) {
    const email = assignEmails[order.id]?.trim();
    if (!email) { setAssignMessages((current) => ({ ...current, [order.id]: "اكتب إيميل حساب العميل أولًا." })); return; }
    setAssigning(order.id); setAssignMessages((current) => ({ ...current, [order.id]: "" }));
    const { data, error: assignError } = await supabase.rpc("assign_order_to_customer", { p_reference: order.reference, p_email: email });
    if (assignError || !data) setAssignMessages((current) => ({ ...current, [order.id]: "لم يتم ربط الطلب. تأكد أن العميل لديه حساب بهذا الإيميل." }));
    else {
      setOrders((current) => current.map((entry) => entry.id === order.id ? { ...entry, customer_user_id: "linked" } : entry));
      setAssignMessages((current) => ({ ...current, [order.id]: "تم ربط الطلب بحساب العميل." }));
    }
    setAssigning("");
  }

  const visibleOrders = orders.filter((order) => {
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || [order.reference, order.customer_name, order.customer_phone].some((value) => String(value || "").toLowerCase().includes(query));
    return matchesStatus && matchesSearch;
  });

  if (!isOwner) return <main className="auth-shell"><section className="auth-card"><span className="auth-eyebrow">SOUL · ADMIN</span><h1>هذه الصفحة للمالك فقط</h1><Link className="auth-submit account-link" to="/">العودة للمتجر</Link></section></main>;
  const pendingCount = orders.filter((order) => order.status === "awaiting_deposit").length;
  const inProgressCount = orders.filter((order) => ["deposit_received", "preparing", "shipped"].includes(order.status)).length;
  const deliveredCount = orders.filter((order) => order.status === "delivered").length;
  return <main className="auth-shell admin-shell" dir={lang === "ar" ? "rtl" : "ltr"}>
    <section className="auth-card admin-card">
      <Link className="auth-back" to="/account">← حسابي</Link>
      <div className="admin-heading"><div><span className="auth-eyebrow">SOUL · ORDER MANAGEMENT</span><h1>طلبات الموقع</h1><p className="admin-intro">تابع الطلبات وحدّث حالتها من مكان واحد.</p></div><button className="auth-secondary admin-refresh" type="button" onClick={() => { setLoading(true); setReloadKey((key) => key + 1); }}>تحديث</button></div>
      {error && <p className="auth-error" role="alert">{error}</p>}
      {!loading && <div className="admin-stats"><div><span>إجمالي الطلبات</span><strong>{orders.length}</strong></div><div><span>بانتظار العربون</span><strong>{pendingCount}</strong></div><div><span>قيد التنفيذ</span><strong>{inProgressCount}</strong></div><div><span>تم التسليم</span><strong>{deliveredCount}</strong></div></div>}
      {loading ? <div className="admin-loading">جارٍ تحميل الطلبات…</div> : orders.length === 0 ? <div className="admin-empty admin-empty-state"><span>✦</span><h2>لسه مفيش طلبات</h2><p>أي طلب جديد هتلاقيه هنا.</p></div> : <>
        <div className="admin-toolbar"><label className="admin-search"><span>⌕</span><input type="search" placeholder="ابحث برقم الطلب أو اسم العميل أو الموبايل" value={search} onChange={(event) => setSearch(event.target.value)}/></label><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="فلترة حسب الحالة"><option value="all">كل الحالات</option>{Object.entries(orderStatusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div>
        <div className="admin-results-count">{visibleOrders.length} طلب</div>
        {visibleOrders.length === 0 ? <p className="admin-empty">مش لاقيين طلبات مطابقة للبحث.</p> : <div className="admin-order-list">{visibleOrders.map((order) => <article className="admin-order" key={order.id}>
          <div className="admin-order-top"><div><strong className="admin-order-ref" dir="ltr">{order.reference}</strong><time>{new Date(order.created_at).toLocaleString(lang === "ar" ? "ar-EG" : "en-US")}</time></div><span className={`order-status-badge status-${order.status}`}>{orderStatusLabels[order.status] || order.status}</span></div>
          <div className="admin-order-content"><div className="admin-customer"><strong>{order.customer_name}</strong><a href={`tel:${order.customer_phone}`} dir="ltr">{order.customer_phone}</a><p>{order.customer_address}</p></div><div className="admin-items">{(order.items || []).map((item, index) => <div key={`${item.id || item.name}-${index}`}><span>{item.name} <small>× {item.quantity}</small></span><strong>{item.currency}{Number(item.line_total).toLocaleString(lang === "ar" ? "ar-EG" : "en-US")}</strong></div>)}</div></div>
          <div className="admin-payment-summary">{(order.totals || []).map((total) => <div key={total.currency}><span>الإجمالي<strong>{total.currency}{Number(total.amount).toLocaleString("ar-EG")}</strong></span><span>العربون<strong>{total.currency}{Number(total.deposit).toLocaleString("ar-EG")}</strong></span><span>عند الاستلام<strong>{total.currency}{Number(total.remaining).toLocaleString("ar-EG")}</strong></span></div>)}</div>
          <div className="admin-order-bottom"><div className="admin-order-tools"><span className="payment-method-tag">{order.payment_method === "instapay" ? "InstaPay" : "محفظة"}</span>{order.customer_user_id ? <span className="order-linked">مرتبط بحساب العميل</span> : <details className="admin-link-details"><summary>ربط بحساب عميل</summary><div className="admin-assign"><label>إيميل حساب العميل<input type="email" value={assignEmails[order.id] || ""} onChange={(event) => setAssignEmails((current) => ({ ...current, [order.id]: event.target.value }))} placeholder="name@example.com" dir="ltr"/></label><button type="button" className="auth-secondary" onClick={() => assignOrder(order)} disabled={assigning === order.id}>{assigning === order.id ? "جارٍ الربط…" : "ربط الطلب"}</button>{assignMessages[order.id] && <small role="status">{assignMessages[order.id]}</small>}</div></details>}</div><label className="admin-status-control"><span>تحديث الحالة</span><select aria-label={`حالة الطلب ${order.reference}`} value={order.status} disabled={updating === order.id} onChange={(event) => setStatus(order.id, event.target.value)}>{Object.entries(orderStatusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label></div>
        </article>)}</div>}
      </>}
    </section>
  </main>;
}

export function MyOrdersPage({ lang }) {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  useEffect(() => {
    let active = true;
    supabase.from("orders").select("id,reference,items,totals,status,created_at").eq("customer_user_id", user.id).order("created_at", { ascending: false }).then(({ data, error: queryError }) => {
      if (!active) return;
      if (queryError) setError("تعذر تحميل طلباتك. حاول تحديث الصفحة.");
      else setOrders(data || []);
      setLoading(false);
    });
    return () => { active = false; };
  }, [user.id, reloadKey]);
  return <main className="auth-shell admin-shell" dir={lang === "ar" ? "rtl" : "ltr"}><section className="auth-card admin-card customer-orders-card"><Link className="auth-back" to="/account">← حسابي</Link><span className="auth-eyebrow">SOUL · MY ORDERS</span><h1>طلباتي</h1><p className="admin-intro">كل طلباتك وحالتها في مكان واحد.</p><button className="auth-secondary orders-refresh" type="button" onClick={() => { setLoading(true); setReloadKey((key) => key + 1); }}>تحديث الحالة</button>{error && <p className="auth-error" role="alert">{error}</p>}{loading ? <p>جارٍ تحميل الطلبات…</p> : orders.length === 0 ? <div className="admin-empty admin-empty-state"><span>✦</span><h2>مفيش طلبات مرتبطة بالحساب</h2><p>الطلبات الجديدة هتظهر هنا تلقائيًا لما تطلب وأنت مسجل الدخول.</p><Link className="auth-submit account-link" to="/">ابدأ التسوق</Link></div> : <div className="admin-order-list">{orders.map((order) => { const steps = ["deposit_received", "preparing", "shipped", "delivered"]; const currentStep = steps.indexOf(order.status); return <article className="admin-order customer-order-card" key={order.id}><header className="customer-order-heading"><div><strong className="admin-order-ref" dir="ltr">{order.reference}</strong><time>{new Date(order.created_at).toLocaleString(lang === "ar" ? "ar-EG" : "en-US")}</time></div><span className={`order-status-badge status-${order.status}`}>{orderStatusLabels[order.status] || order.status}</span></header>{order.status !== "cancelled" && <div className="customer-order-progress">{["العربون", "التجهيز", "الشحن", "التسليم"].map((label, index) => <div className={currentStep >= index ? "complete" : ""} key={label}><i/><span>{label}</span></div>)}</div>}{order.status === "cancelled" && <p className="cancelled-note">تم إلغاء الطلب. لو محتاج مساعدة تواصل معنا على واتساب.</p>}<div className="admin-items">{(order.items || []).map((item, index) => <div key={`${item.id || item.name}-${index}`}><span>{item.name} <small>× {item.quantity}</small></span><strong>{item.currency}{Number(item.line_total).toLocaleString(lang === "ar" ? "ar-EG" : "en-US")}</strong></div>)}</div><div className="customer-order-total">{(order.totals || []).map((total) => <div key={total.currency}><span>الإجمالي <strong>{total.currency}{Number(total.amount).toLocaleString("ar-EG")}</strong></span><span>المتبقي عند الاستلام <strong>{total.currency}{Number(total.remaining).toLocaleString("ar-EG")}</strong></span></div>)}</div></article>;})}</div>}</section></main>;
}

export function CheckoutPage({ lang, items = [], onOrderPlaced }) {
  const t = copy[lang];
  const { user } = useAuth();
  const [paymentMethod, setPaymentMethod] = useState("wallet");
  const [copyMessage, setCopyMessage] = useState("");
  const [customerName, setCustomerName] = useState(user?.user_metadata?.full_name || "");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [governorate, setGovernorate] = useState("");
  const [checkoutStep, setCheckoutStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const phone = "01001593812";
  const locale = lang === "ar" ? "ar-EG" : "en-US";
  const customerPhoneE164 = /^01[0125]\d{8}$/.test(customerPhone) ? `+20${customerPhone.slice(1)}` : "";
  const cartSignature = items.map((item) => `${item.key || item.id}:${item.quantity}`).sort().join("|");
  const orderScope = user?.id || "guest";
  const orderReference = useMemo(() => {
    const storageKey = `soul-order-reference:${orderScope}`;
    try {
      const saved = JSON.parse(window.sessionStorage.getItem(storageKey) || "null");
      if (saved?.cart === cartSignature && saved?.reference) return saved.reference;
    } catch { /* Create a new reference if session storage is unavailable. */ }
    const reference = `SO-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    try { window.sessionStorage.setItem(storageKey, JSON.stringify({ cart: cartSignature, reference })); }
    catch { /* The reference remains available for this page view. */ }
    return reference;
  }, [cartSignature, orderScope]);
  const pricedItems = items.map((item) => {
    const rawAmount = item.priceAmount;
    const parsedFromPrice = String(item.price || "").match(/\d[\d,.]*/)?.[0];
    const candidate = rawAmount !== null && rawAmount !== undefined && rawAmount !== "" ? Number(rawAmount) : parsedFromPrice ? Number(parsedFromPrice.replaceAll(",", "")) : NaN;
    return {
      ...item,
      quantity: Math.max(1, Number.parseInt(item.quantity, 10) || 1),
      amount: Number.isFinite(candidate) ? candidate : null
    };
  });
  const totals = pricedItems.reduce((groups, item) => {
    if (item.amount === null) return groups;
    const currency = item.priceCurrency || "EGP ";
    const group = groups.find((entry) => entry.currency === currency);
    if (group) group.amount += item.amount * item.quantity;
    else groups.push({ currency, amount: item.amount * item.quantity });
    return groups;
  }, []);
  const hasUnpricedItems = pricedItems.some((item) => item.amount === null);
  const formatTotal = (entry) => `${entry.currency}${entry.amount.toLocaleString(locale)}`;
  const formatShare = (entry, amount) => `${entry.currency}${amount.toLocaleString(locale)}`;
  const selectedGovernorate = governorates.find((entry) => entry.id === governorate);
  const orderTotals = totals.map((entry, index) => {
    const shipping = index === 0 && selectedGovernorate ? selectedGovernorate.fee : 0;
    const amount = entry.amount + shipping;
    const deposit = Math.round(amount * 0.1);
    return { ...entry, shipping, amount, deposit, remaining: amount - deposit };
  });
  const governorateLabel = selectedGovernorate ? (lang === "ar" ? selectedGovernorate.ar : selectedGovernorate.en) : "";
  const shippingLabel = selectedGovernorate ? `EGP ${selectedGovernorate.fee.toLocaleString(locale)}` : "";
  const depositSummary = orderTotals.map((entry) => formatShare(entry, entry.deposit)).join(" · ");
  const remainderSummary = orderTotals.map((entry) => formatShare(entry, entry.remaining)).join(" · ");

  function continueToPayment() {
    setSubmitError("");
    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      setSubmitError(lang === "ar" ? "اكتب الاسم ورقم الموبايل والعنوان لإتمام الطلب." : "Enter your name, phone, and address to continue.");
      return;
    }
    if (!customerPhoneE164) {
      setSubmitError(lang === "ar" ? "اكتب رقم موبايل مصري صحيحًا من ١١ رقمًا." : "Enter a valid 11-digit Egyptian mobile number.");
      return;
    }
    if (!selectedGovernorate) { setSubmitError(t.checkoutGovernorateRequired); return; }
    setCheckoutStep(2);
  }

  async function copyPhone() {
    try {
      await navigator.clipboard.writeText(phone);
      setCopyMessage(t.checkoutCopied);
    } catch {
      const input = document.getElementById("checkout-transfer-phone");
      input?.focus();
      input?.select();
      const copied = document.execCommand("copy");
      setCopyMessage(copied ? t.checkoutCopied : t.checkoutCopyError);
    }
    window.setTimeout(() => setCopyMessage(""), 2200);
  }

  async function saveOrderAndOpenWhatsApp() {
    setSubmitError("");
    if (!selectedGovernorate) { setSubmitError(t.checkoutGovernorateRequired); return; }
    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      setSubmitError(lang === "ar" ? "اكتب الاسم ورقم الموبايل والعنوان لإتمام الطلب." : "Enter your name, phone, and address to place the order.");
      return;
    }
    if (!customerPhoneE164) { setSubmitError(lang === "ar" ? "اكتب رقم موبايل مصري صحيحًا من ١١ رقمًا." : "Enter a valid 11-digit Egyptian mobile number."); return; }
    if (!supabase) { setSubmitError(t.authSetupRequired); return; }
    if (!user) { setSubmitError(lang === "ar" ? "سجّل الدخول أولًا لإتمام الطلب." : "Please sign in before placing your order."); return; }
    setSubmitting(true);
    try {
      const { data: savedOrder, error: saveError } = await supabase.rpc("create_order", {
        p_reference: orderReference,
        p_customer_name: customerName.trim().slice(0, 120),
        p_customer_phone: customerPhoneE164,
        p_customer_address: customerAddress.trim().slice(0, 500),
        p_governorate: governorate,
        p_payment_method: paymentMethod,
        p_items: pricedItems.map((item) => ({ id: item.productId || item.id || item.key, name: lang === "ar" ? item.nameAr || item.name : item.name, nameAr: item.nameAr || item.name, quantity: item.quantity }))
      });
      if (saveError || !savedOrder) {
        setSubmitError(lang === "ar" ? "تعذر تسجيل الطلب. راجع اتصالك وحاول مرة أخرى." : "We couldn't save the order. Check your connection and try again.");
        return;
      }
      const itemsSummary = pricedItems.map((item) => `${lang === "ar" ? item.nameAr || item.name : item.name} × ${item.quantity}`).join("، ");
      const total = `EGP ${Number(savedOrder.total_amount).toLocaleString(locale)}`;
      const deposit = `EGP ${Number(savedOrder.deposit_amount).toLocaleString(locale)}`;
      const remaining = `EGP ${Number(savedOrder.remaining_amount).toLocaleString(locale)}`;
      const shipping = `EGP ${Number(savedOrder.shipping_amount).toLocaleString(locale)}`;
      const message = lang === "ar"
        ? `السلام عليكم، رقم الطلب ${savedOrder.reference}. الاسم: ${customerName.trim()}. رقم الموبايل: ${customerPhoneE164}. المنتجات: ${itemsSummary}. المحافظة: ${governorateLabel}. الشحن: ${shipping}. الإجمالي شامل الشحن: ${total}. العربون المحول ١٠٪: ${deposit}. الباقي عند الاستلام: ${remaining}. سأرفق صورة التحويل هنا.`
        : `Hello, order ${savedOrder.reference}. Name: ${customerName.trim()}. Phone: ${customerPhoneE164}. Items: ${itemsSummary}. Governorate: ${governorateLabel}. Shipping: ${shipping}. Total including shipping: ${total}. 10% deposit: ${deposit}. Remaining on delivery: ${remaining}. I will attach the transfer screenshot here.`;
      onOrderPlaced?.();
      window.location.assign(`https://wa.me/201042884140?text=${encodeURIComponent(message)}`);
    } catch {
      setSubmitError(lang === "ar" ? "تعذر الاتصال لتسجيل الطلب. حاول مرة أخرى." : "Could not connect to save the order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return <main className="auth-shell checkout-shell"><section className="auth-card account-card checkout-card" dir={lang === "ar" ? "rtl" : "ltr"}>
    <span className="auth-eyebrow">SOUL · CHECKOUT</span><h1>{t.checkoutTitle}</h1>
    {pricedItems.length === 0 ? <><p>{t.checkoutEmpty}</p><Link className="auth-submit account-link" to="/">{t.continueShopping}</Link></> : <>
      <div className="checkout-reference"><span>{lang === "ar" ? "رقم الطلب" : "Order reference"}</span><strong dir="ltr">{orderReference}</strong></div>
      {hasUnpricedItems ? <div className="checkout-order"><h2>{lang === "ar" ? "ملخص الطلب" : "Order summary"}</h2>{pricedItems.map((item) => <div className="checkout-order-line" key={item.key || item.id}><span>{lang === "ar" ? item.nameAr || item.name : item.name} <small>× {item.quantity}</small></span><strong>{item.amount === null ? t.cartPriceOnRequest : `${item.priceCurrency || "EGP "}${(item.amount * item.quantity).toLocaleString(locale)}`}</strong></div>)}<p className="checkout-warning">{t.checkoutUnpriced}</p></div> : <>
        <ol className="checkout-progress" aria-label={lang === "ar" ? "خطوات إتمام الطلب" : "Checkout steps"}>
          <li className={checkoutStep === 1 ? "active" : "complete"}><span>1</span>{lang === "ar" ? "بيانات التوصيل" : "Delivery details"}</li>
          <li className={checkoutStep === 2 ? "active" : ""}><span>2</span>{lang === "ar" ? "مراجعة الطلب والدفع" : "Review and payment"}</li>
        </ol>
        {checkoutStep === 1 ? <>
          <p className="checkout-instructions">{lang === "ar" ? "اكتب بيانات التوصيل، وبعدها راجع المنتجات والمبلغ قبل تأكيد الطلب." : "Enter your delivery details, then review your items and total before placing the order."}</p>
          <div className="checkout-customer-fields">
            <label>{lang === "ar" ? "الاسم بالكامل" : "Full name"}<input autoComplete="name" value={customerName} onChange={(event) => setCustomerName(event.target.value)} maxLength={120}/></label>
            <div className="checkout-phone-field"><label htmlFor="checkout-customer-phone">{lang === "ar" ? "رقم الموبايل" : "Phone number"}</label><div className="checkout-international-phone"><span className="checkout-phone-country" dir="ltr">+20 <span>{lang === "ar" ? "مصر" : "Egypt"}</span></span><input id="checkout-customer-phone" type="tel" inputMode="numeric" autoComplete="tel-national" dir="ltr" value={customerPhone} onChange={(event) => setCustomerPhone(normalizePhoneDigits(event.target.value).slice(0, 11))} maxLength={11} pattern="01[0125][0-9]{8}" placeholder="01012345678" aria-invalid={Boolean(customerPhone) && !customerPhoneE164}/></div>{customerPhone && !customerPhoneE164 && <small className="checkout-phone-hint">{lang === "ar" ? "اكتب ١١ رقمًا يبدأ بـ01، والرقم الثالث 0 أو 1 أو 2 أو 5" : "Enter 11 digits starting with 01; the third digit must be 0, 1, 2, or 5."}</small>}</div>
            <label>{t.checkoutGovernorate}<select value={governorate} onChange={(event) => setGovernorate(event.target.value)}><option value="">{t.checkoutGovernoratePlaceholder}</option>{governorates.map((entry) => <option key={entry.id} value={entry.id}>{lang === "ar" ? entry.ar : entry.en}</option>)}</select></label>
            <label>{lang === "ar" ? "عنوان التوصيل بالتفصيل" : "Delivery address"}<textarea autoComplete="street-address" value={customerAddress} onChange={(event) => setCustomerAddress(event.target.value)} maxLength={500} rows={3}/></label>
          </div>
          {submitError && <p className="auth-error" role="alert">{submitError}</p>}
          <button type="button" className="checkout-step-action" onClick={continueToPayment}>{lang === "ar" ? "التالي: مراجعة الطلب والدفع" : "Next: review and payment"}</button>
        </> : <>
          <div className="checkout-review-head"><div><strong>{customerName.trim()}</strong><span dir="ltr">+20 {customerPhone}</span><span>{governorateLabel} · {customerAddress.trim()}</span></div><button type="button" className="checkout-edit-details" onClick={() => { setCheckoutStep(1); setSubmitError(""); }}>{lang === "ar" ? "تعديل البيانات" : "Edit details"}</button></div>
          <div className="checkout-order"><h2>{lang === "ar" ? "مراجعة الطلب" : "Review your order"}</h2>{pricedItems.map((item) => <div className="checkout-order-line" key={item.key || item.id}><span>{lang === "ar" ? item.nameAr || item.name : item.name} <small>× {item.quantity}</small></span><strong>{item.originalPriceAmount && <del>{`${item.priceCurrency || "EGP "}${(item.originalPriceAmount * item.quantity).toLocaleString(locale)}`}</del>}<b>{`${item.priceCurrency || "EGP "}${(item.amount * item.quantity).toLocaleString(locale)}`}</b></strong></div>)}<div className="checkout-order-line"><span>{t.checkoutShipping}</span><strong>EGP {selectedGovernorate.fee.toLocaleString(locale)}</strong></div><p className="checkout-instructions">{t.checkoutShippingRates}</p><div className="checkout-total"><span>{t.checkoutAmount}</span><strong>{orderTotals.map(formatTotal).join(" · ")}</strong></div>{orderTotals.map((entry) => <div className="checkout-split" key={entry.currency}><div><span>{t.checkoutDeposit}</span><strong>{formatShare(entry, entry.deposit)}</strong></div><div><span>{t.checkoutRemaining}</span><strong>{formatShare(entry, entry.remaining)}</strong></div></div>)}</div>
          <p className="checkout-delivery-time">{lang === "ar" ? "مدة التوصيل المتوقعة: من 7 إلى 10 أيام." : "Estimated delivery: 7 to 10 days."}</p>
          <p className="checkout-instructions">{t.checkoutText}</p>
          <fieldset className="checkout-methods"><legend>{lang === "ar" ? "طريقة التحويل" : "Transfer method"}</legend><label><input type="radio" name="payment-method" value="wallet" checked={paymentMethod === "wallet"} onChange={() => setPaymentMethod("wallet")}/><span>{t.checkoutWallet}</span></label><label><input type="radio" name="payment-method" value="instapay" checked={paymentMethod === "instapay"} onChange={() => setPaymentMethod("instapay")}/><span>{t.checkoutInstaPay}</span></label></fieldset>
          <div className="checkout-transfer"><label htmlFor="checkout-transfer-phone">{t.checkoutPhone}</label><div className="checkout-phone-row"><input id="checkout-transfer-phone" type="tel" value={phone} readOnly dir="ltr"/><button type="button" onClick={copyPhone}>{t.checkoutCopy}</button></div>{copyMessage && <span className="checkout-copy-message" role="status">{copyMessage}</span>}</div>
          <p className="checkout-instructions">{t.checkoutTransferInstructions}</p><p className="checkout-policy" role="note">{t.checkoutPolicy}</p>
          {submitError && <p className="auth-error" role="alert">{submitError}</p>}
          <button type="button" className="checkout-whatsapp" onClick={saveOrderAndOpenWhatsApp} disabled={submitting}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.4 11.8a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.3-4.8a8.4 8.4 0 1 1 16.1-3.9Z"/><path d="M8.7 8.2c.2-.5.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2.1.4 0 .6l-.5.7c-.2-.2-.2-.2 0 .6.5.9 1.3 1.7 2.2 2.2.2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.5.7c.3.1.4.3.4.5 0 .3-.1 1-.6 1.4-.5.5-1.2.7-1.9.5-1.1-.3-2.4-1-3.8-2.3-1.2-1.1-2.1-2.6-2.4-3.7-.2-.7 0-1.3.4-1.7Z"/></svg>{submitting ? (lang === "ar" ? "جارٍ تسجيل الطلب…" : "Saving order…") : (lang === "ar" ? "سجّل الطلب وأرسل صورة التحويل على واتساب" : "Place order and send transfer screenshot on WhatsApp")}</button>
        </>}
      </>}
      <Link className="auth-submit account-link" to="/">{t.continueShopping}</Link>
    </>}
  </section></main>;
}
