import { Link } from "react-router-dom";
import { copy } from "../translations.js";

export default function Footer({ lang, showToast }) {
  const t = copy[lang];
  const helpMessages = lang === "ar" ? {
    contact: "السلام عليكم، عندي استفسار عن منتجات SOUL.",
    shipping: "السلام عليكم، عندي استفسار عن الشحن والتوصيل.",
    returns: "السلام عليكم، عندي استفسار عن الاستبدال والاسترجاع."
  } : {
    contact: "Hello, I have a question about SOUL products.",
    shipping: "Hello, I have a question about shipping and delivery.",
    returns: "Hello, I have a question about returns and exchanges."
  };
  const whatsappLink = (topic) => `https://wa.me/201042884140?text=${encodeURIComponent(helpMessages[topic])}`;
  const onSubmit = (event) => { event.preventDefault(); event.currentTarget.reset(); showToast(t.newsletterSuccess); };
  return <footer className="site-footer" id="footer"><div className="footer-main">
    <div className="footer-brand-block"><Link className="wordmark footer-wordmark" to="/">SOUL</Link><p>{t.footerAbout}</p></div>
    <div><h3>{t.footerExplore}</h3><Link to="/#brands">{t.navFamilies}</Link><Link to="/#finder">{t.navFinder}</Link><Link to="/#bestsellers">{t.navBest}</Link></div>
    <div><h3>{t.footerHelp}</h3><a href={whatsappLink("contact")} target="_blank" rel="noreferrer">{t.contact}</a><a href={whatsappLink("shipping")} target="_blank" rel="noreferrer">{t.shipping}</a><a href={whatsappLink("returns")} target="_blank" rel="noreferrer">{t.returns}</a></div>
    <form className="newsletter" onSubmit={onSubmit}><h3>{t.newsletterTitle}</h3><p>{t.newsletterText}</p><div className="newsletter-field"><input type="email" required placeholder={t.emailPlaceholder} aria-label={t.emailPlaceholder}/><button type="submit" aria-label={lang === "ar" ? "اشتراك" : "Subscribe"}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13 13 3M5 3h8v8"/></svg></button></div></form>
  </div><div className="footer-bottom"><span>© 2026 SOUL PERFUMES</span><div><Link to="/privacy">{t.privacy}</Link><Link to="/terms">{t.terms}</Link></div><span>{t.madeIn}</span></div></footer>;
}

