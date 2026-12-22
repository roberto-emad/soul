import { useEffect } from "react";
import { Link } from "react-router-dom";
import { copy } from "../translations.js";

function itemAmount(item) {
  if (item.priceAmount !== null && item.priceAmount !== undefined && item.priceAmount !== "") {
    const amount = Number(item.priceAmount);
    if (Number.isFinite(amount)) return amount;
  }
  const match = String(item.price || "").match(/\d[\d,.]*/);
  if (!match) return null;
  const parsed = Number(match[0].replaceAll(",", ""));
  return Number.isFinite(parsed) ? parsed : null;
}

function itemCurrency(item) {
  if (item.priceCurrency) return item.priceCurrency;
  const raw = String(item.price || "");
  if (/\bEGP\b/i.test(raw)) return "EGP ";
  return raw.match(/[\p{Sc}]/u)?.[0] || "";
}

export default function CartDrawer({ lang, open, onClose, items, onQuantityChange, onRemove, onCheckout }) {
  const t = copy[lang];
  const locale = lang === "ar" ? "ar-EG" : "en-US";
  const pricedItems = items.map((item) => ({
    ...item,
    quantity: Math.max(1, Number.parseInt(item.quantity, 10) || 1),
    computedAmount: itemAmount(item),
    computedCurrency: itemCurrency(item)
  }));
  const totals = pricedItems.reduce((groups, item) => {
    if (item.computedAmount === null) return groups;
    const currency = item.computedCurrency || "";
    const group = groups.find((entry) => entry.currency === currency);
    if (group) group.amount += item.computedAmount * item.quantity;
    else groups.push({ currency, amount: item.computedAmount * item.quantity });
    return groups;
  }, []);
  const hasUnpricedItems = pricedItems.some((item) => item.computedAmount === null);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => { if (event.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;
  const productName = (item) => lang === "ar" ? item.nameAr : item.name;
  const formatPrice = (amount, currency) => `${currency}${amount.toLocaleString(locale)}`;
  const priceFor = (item) => item.computedAmount === null
    ? t.cartPriceOnRequest
    : formatPrice(item.computedAmount, item.computedCurrency);

  return <div className="cart-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title" dir={lang === "ar" ? "rtl" : "ltr"}>
      <div className="cart-header"><div><span className="eyebrow">SOUL · YOUR SELECTION</span><h2 id="cart-title">{t.cartTitle} <span>({pricedItems.reduce((count, item) => count + item.quantity, 0)})</span></h2></div><button className="cart-close" type="button" onClick={onClose} aria-label={lang === "ar" ? "إغلاق الحقيبة" : "Close bag"}>×</button></div>
      {items.length === 0 ? <div className="cart-empty"><span className="cart-empty-icon">◇</span><p>{t.cartEmpty}</p><button type="button" className="cart-continue" onClick={onClose}>{t.cartContinue}</button></div> : <>
        <div className="cart-items">{pricedItems.map((item) => <article className="cart-item" key={item.key}>
          {item.image ? <img src={item.image} alt="" className="cart-item-image"/> : <div className="cart-item-image cart-item-placeholder">S</div>}
          <div className="cart-item-details"><span className="cart-item-brand">{item.brand}</span><strong>{productName(item)}</strong><span className="cart-item-price">{item.originalPriceAmount && <del>{formatPrice(item.originalPriceAmount, item.computedCurrency)}</del>}<strong>{priceFor(item)}</strong>{item.computedAmount !== null && <small> · {t.cartEach}</small>}</span>
            {item.computedAmount !== null && item.quantity > 1 && <span className="cart-line-total">{t.cartLineTotal}: {formatPrice(item.computedAmount * item.quantity, item.computedCurrency)}</span>}
            <div className="cart-item-controls"><div className="cart-quantity" aria-label={t.cartQuantity}><button type="button" onClick={() => onQuantityChange(item.key, -1)} aria-label={lang === "ar" ? "تقليل الكمية" : "Decrease quantity"}>−</button><span>{item.quantity}</span><button type="button" onClick={() => onQuantityChange(item.key, 1)} aria-label={lang === "ar" ? "زيادة الكمية" : "Increase quantity"}>+</button></div><button type="button" className="cart-remove" onClick={() => onRemove(item.key)}>{t.cartRemove}</button></div>
          </div>
        </article>)}</div>
        <div className="cart-footer"><div className="cart-subtotal"><span>{t.cartSubtotal}</span><strong>{totals.length ? totals.map((entry) => formatPrice(entry.amount, entry.currency)).join(" · ") : t.cartTotalOnRequest}</strong></div>{hasUnpricedItems && <p className="cart-unpriced-note">{t.cartUnpricedNote}</p>}<p className="cart-shipping-note">{t.checkoutShippingRates}</p><p className="cart-policy">{t.checkoutPolicy}</p><button className="cart-checkout" type="button" onClick={onCheckout}>{t.cartCheckout}</button><Link className="cart-continue-link" to="/" onClick={onClose}>{t.cartContinue}</Link></div>
      </>}
    </aside>
  </div>;
}
