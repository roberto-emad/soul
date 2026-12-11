import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { brands } from "../data.js";
import { copy } from "../translations.js";

const searchableProducts = brands.flatMap((brand) => brand.products.map((product) => ({ brand, product })));

const Icon = ({ name }) => name === "search" ? (
  <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.5 15.5 4.2 4.2"/></svg>
) : name === "orders" ? (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5h11M8 12h11M8 18.5h11"/><path d="M4.5 5.5h.01M4.5 12h.01M4.5 18.5h.01"/></svg>
) : name === "bag" ? (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 8.5h13l1 12h-15l1-12Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></svg>
) : (
  <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M4.8 20c.7-3.4 3.4-5.4 7.2-5.4s6.5 2 7.2 5.4"/></svg>
);

export default function Header({ lang, setLang, bagCount, isAuthenticated, isAdmin, onCartOpen }) {
  const t = copy[lang];
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInput = useRef(null);
  const searchResults = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase();
    if (!query) return [];
    return searchableProducts.filter(({ brand, product }) => `${product.name} ${product.nameAr} ${brand.name} ${brand.arabicName} ${product.description || ""} ${product.descriptionAr || ""}`.toLocaleLowerCase().includes(query)).slice(0, 8);
  }, [searchQuery]);

  useEffect(() => {
    if (!searchOpen) return undefined;
    searchInput.current?.focus();
    const closeOnEscape = (event) => { if (event.key === "Escape") setSearchOpen(false); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [searchOpen]);

  return <>
    <header className="site-header">
      <nav className="main-nav" aria-label="Main navigation">
        <Link to="/#home">{t.navHome}</Link><Link to="/#bestsellers">{t.navBest}</Link><Link to="/#finder">{t.navFinder}</Link><Link to="/#brands">{t.navFamilies}</Link><Link to="/#about">{t.navAbout}</Link>
      </nav>
      <Link className="wordmark" to="/">SOUL</Link>
      <div className="header-actions">
        <button className="icon-button" type="button" aria-label={lang === "ar" ? "بحث" : "Search"} onClick={() => setSearchOpen(true)}><Icon name="search" /></button>
        <button className="language-toggle" type="button" onClick={() => setLang(lang === "ar" ? "en" : "ar")} aria-label="Switch language">{lang === "ar" ? "EN" : "عربي"}</button>
        <Link className="icon-button" to={isAuthenticated ? "/account" : "/login"} aria-label={isAuthenticated ? (lang === "ar" ? "حسابي" : "My account") : (lang === "ar" ? "تسجيل الدخول" : "Sign in")}><Icon name="user"/></Link>
        {isAuthenticated && <Link className="orders-nav-link" to={isAdmin ? "/admin" : "/my-orders"} aria-label={isAdmin ? (lang === "ar" ? "الإدارة" : "Admin") : (lang === "ar" ? "طلباتي" : "My orders")}><Icon name="orders"/><span className="orders-nav-label">{isAdmin ? (lang === "ar" ? "الإدارة" : "Admin") : (lang === "ar" ? "طلباتي" : "My orders")}</span></Link>}
        <button className="bag-button" type="button" onClick={onCartOpen} aria-label={lang === "ar" ? "حقيبة التسوق" : "Shopping bag"} aria-haspopup="dialog"><Icon name="bag"/><span className="bag-count">{bagCount}</span></button>
      </div>
    </header>
    {searchOpen && <div className="site-search-backdrop" onMouseDown={() => setSearchOpen(false)}><section className="site-search-panel" role="dialog" aria-modal="true" aria-label={lang === "ar" ? "البحث عن عطر" : "Search fragrances"} onMouseDown={(event) => event.stopPropagation()}><div className="site-search-input-row"><Icon name="search"/><input ref={searchInput} type="search" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder={lang === "ar" ? "ابحث عن عطر أو براند…" : "Search a fragrance or brand…"}/><button type="button" onClick={() => { setSearchOpen(false); setSearchQuery(""); }} aria-label={lang === "ar" ? "إغلاق البحث" : "Close search"}>×</button></div>{searchQuery.trim() ? <div className="site-search-results">{searchResults.length ? searchResults.map(({ brand, product }) => <Link key={`${brand.id}:${product.id}`} to={`/brands/${brand.id}/products/${product.id}`} onClick={() => { setSearchOpen(false); setSearchQuery(""); }}><img src={product.image} alt=""/><span><strong>{lang === "ar" ? product.nameAr : product.name}</strong><small>{lang === "ar" ? brand.arabicName : brand.name}</small></span><b aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3 13 13 3M5 3h8v8"/></svg></b></Link>) : <p>{lang === "ar" ? "مفيش نتائج مطابقة. جرّب اسم تاني." : "No matching fragrances. Try another search."}</p>}</div> : <p className="site-search-hint">{lang === "ar" ? "اكتب اسم العطر أو البراند لعرض النتائج." : "Type a fragrance or brand to see results."}</p>}</section></div>}
    <div className="promise-strip"><span>{t.promiseOriginal}</span><span>{t.promiseDelivery}</span></div>
  </>;
}

