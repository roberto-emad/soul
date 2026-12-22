import { useEffect, useState } from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./auth/AuthContext.jsx";
import ProtectedRoute from "./auth/ProtectedRoute.jsx";
import Header from "./components/Header.jsx";
import SaleBanner from "./components/SaleBanner.jsx";
import { CheckoutPage, ForgotPasswordPage, LoginPage, ResetPasswordPage, SignupPage, AccountPage, AdminOrdersPage, MyOrdersPage } from "./pages/AuthPages.jsx";
import BrandPage from "./pages/BrandPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import ProductPage from "./pages/ProductPage.jsx";
import PolicyPage from "./pages/PolicyPage.jsx";
import CartDrawer from "./components/CartDrawer.jsx";
import WhatsAppInquiry from "./components/WhatsAppInquiry.jsx";
import { supabase } from "./lib/supabase.js";
import { brands } from "./data.js";
import { copy } from "./translations.js";

function normalizeCart(items) {
  const removedIbraqItems = new Set(["amethyst-khozam", "arabian-tobacco", "spanish-tobacco", "blue-oud"]);
  const removedAssafItems = new Set(["arrogate-pink", "troy-enable", "wild-colt-elixir", "assaf-noble", "arrogate-blue", "assaf-feeling"]);
  return (Array.isArray(items) ? items : [])
    .filter((item) => !(item.brand?.toLowerCase().includes("ibraq") && removedIbraqItems.has(item.id || item.key?.split(":").at(-1))) && !(item.brand?.toLowerCase().includes("assaf") && removedAssafItems.has(item.id || item.key?.split(":").at(-1))))
    .map((item) => ({ ...item, quantity: Math.max(1, Number.parseInt(item.quantity, 10) || 1) }))
    .map((item) => {
      const brand = brands.find((entry) => item.brand?.toLowerCase().includes(entry.id));
      if (brand) {
        const product = brand.products.find((entry) => entry.id === (item.productId || item.id) || (item.id || "").startsWith(`${entry.id}-`));
        if (product) return { ...item, productId: product.id, name: item.id !== product.id ? item.name : product.name, nameAr: item.id !== product.id ? item.nameAr : product.nameAr, image: item.image || product.image, price: product.price, priceAr: product.priceAr, originalPrice: product.originalPrice, originalPriceAr: product.originalPriceAr, originalPriceAmount: product.originalPriceAmount, priceAmount: product.priceAmount, priceCurrency: product.priceCurrency };
      }
      return item;
    });
}

export default function App() {
  const [lang, setLang] = useState("ar");
  const [cartItems, setCartItems] = useState([]);
  const [loadedCartKey, setLoadedCartKey] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const cartStorageKey = `soul-cart:${user?.id || "guest"}`;
  const t = copy[lang];
  const bagCount = cartItems.reduce((total, item) => total + (Number(item.quantity) || 0), 0);

  useEffect(() => {
    if (authLoading) return;
    try {
      let savedCart = window.localStorage.getItem(cartStorageKey);
      if (cartStorageKey !== "soul-cart:guest") {
        const guestCart = window.localStorage.getItem("soul-cart:guest");
        if (guestCart !== null) {
          const mergedCart = normalizeCart(JSON.parse(savedCart || "[]"));
          normalizeCart(JSON.parse(guestCart || "[]")).forEach((item) => {
            const key = item.key || `${item.brand || "SOUL"}:${item.id || item.name}`;
            const existing = mergedCart.find((entry) => entry.key === key);
            if (existing) existing.quantity += item.quantity;
            else mergedCart.push({ ...item, key });
          });
          savedCart = JSON.stringify(mergedCart);
          window.localStorage.setItem(cartStorageKey, savedCart);
          window.localStorage.removeItem("soul-cart:guest");
          window.localStorage.removeItem("soul-cart");
        }
      }
      if (savedCart === null && cartStorageKey === "soul-cart:guest") {
        savedCart = window.localStorage.getItem("soul-cart");
        if (savedCart !== null) window.localStorage.setItem(cartStorageKey, savedCart);
      }
      setCartItems(normalizeCart(JSON.parse(savedCart || "[]")));
    } catch { setCartItems([]); }
    setLoadedCartKey(cartStorageKey);
  }, [authLoading, cartStorageKey]);

  useEffect(() => {
    if (authLoading || loadedCartKey !== cartStorageKey) return;
    try { window.localStorage.setItem(cartStorageKey, JSON.stringify(cartItems)); }
    catch { /* Cart remains usable for this session if storage is unavailable. */ }
  }, [authLoading, cartItems, loadedCartKey, cartStorageKey]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  useEffect(() => {
    if (location.hash) window.setTimeout(() => document.querySelector(location.hash)?.scrollIntoView({ behavior: "smooth" }), 40);
    else window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(""), 2300);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const onAdd = (product) => {
    const key = `${product.brand || "SOUL"}:${product.id || product.name}`;
    const rawPrice = String(product.price || "").trim();
    const priceMatch = rawPrice.match(/^([\p{Sc}]?)\s*([\d,.]+)/u);
    const priceAmount = product.priceAmount ?? (priceMatch ? Number(priceMatch[2].replaceAll(",", "")) : null);
    setCartItems((items) => {
      const existing = items.find((item) => item.key === key);
      if (existing) return items.map((item) => item.key === key ? { ...item, quantity: (Number(item.quantity) || 0) + 1 } : item);
      return [...items, {
        key, id: product.id || key, productId: product.productId || product.id || key, name: product.name, nameAr: product.nameAr || product.name,
        brand: product.brand || "SOUL", image: product.image || "", price: product.price || "", priceAr: product.priceAr || "",
        originalPrice: product.originalPrice || "", originalPriceAr: product.originalPriceAr || "", originalPriceAmount: product.originalPriceAmount ?? null,
        priceAmount, priceCurrency: product.priceCurrency || priceMatch?.[1] || "", quantity: 1
      }];
    });
    setToast(t.added.replace("{name}", lang === "ar" ? product.nameAr : product.name));
  };

  const updateQuantity = (key, change) => setCartItems((items) => items
    .map((item) => {
      const quantity = Math.max(1, Number.parseInt(item.quantity, 10) || 1);
      return { ...item, quantity: item.key === key ? quantity + change : quantity };
    })
    .filter((item) => item.quantity > 0));
  const removeFromCart = (key) => setCartItems((items) => items.filter((item) => item.key !== key));

  return <>
    <Header lang={lang} setLang={setLang} bagCount={bagCount} isAuthenticated={Boolean(user)} isAdmin={user?.app_metadata?.role === "admin"} onCartOpen={() => setCartOpen(true)}/>
    <SaleBanner lang={lang}/>
    <Routes>
      <Route path="/" element={<HomePage lang={lang} onAdd={onAdd} showToast={setToast}/>}/>
      <Route path="/brands/:brandId" element={<BrandPage lang={lang} onAdd={onAdd} showToast={setToast}/>}/>
      <Route path="/brands/:brandId/products/:productId" element={<ProductPage lang={lang} onAdd={onAdd} showToast={setToast}/>}/>
      <Route path="/privacy" element={<PolicyPage lang={lang} type="privacy" showToast={setToast}/>}/>
      <Route path="/terms" element={<PolicyPage lang={lang} type="terms" showToast={setToast}/>}/>
      <Route path="/login" element={<LoginPage lang={lang}/>}/>
      <Route path="/signup" element={<SignupPage lang={lang}/>}/>
      <Route path="/forgot-password" element={<ForgotPasswordPage lang={lang}/>}/>
      <Route path="/reset-password" element={<ResetPasswordPage lang={lang}/>}/>
      <Route path="/account" element={<ProtectedRoute lang={lang}><AccountPage lang={lang} onLogout={() => supabase?.auth.signOut()}/></ProtectedRoute>}/>
      <Route path="/admin" element={<ProtectedRoute lang={lang}><AdminOrdersPage lang={lang}/></ProtectedRoute>}/>
      <Route path="/my-orders" element={<ProtectedRoute lang={lang}><MyOrdersPage lang={lang}/></ProtectedRoute>}/>
      <Route path="/checkout" element={<ProtectedRoute lang={lang}><CheckoutPage lang={lang} items={cartItems} onOrderPlaced={() => setCartItems([])}/></ProtectedRoute>}/>
      <Route path="*" element={<HomePage lang={lang} onAdd={onAdd} showToast={setToast}/>}/>
    </Routes>
    <CartDrawer lang={lang} open={cartOpen} onClose={() => setCartOpen(false)} items={cartItems} onQuantityChange={updateQuantity} onRemove={removeFromCart} onCheckout={() => { setCartOpen(false); navigate("/checkout"); }}/>
    <WhatsAppInquiry lang={lang}/>
    <div className={`toast ${toast ? "show" : ""}`} role="status" aria-live="polite">{toast}</div>
  </>;
}

