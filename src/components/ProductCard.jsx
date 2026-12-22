import { useState } from "react";
import { copy } from "../translations.js";
import { Link } from "react-router-dom";

export default function ProductCard({ product, lang, onAdd, detailTo }) {
  const [selectedOption, setSelectedOption] = useState(product.options?.[0] || null);
  const selectedProduct = selectedOption ? {
    ...product,
    productId: product.id,
    id: `${product.id}-${selectedOption.en.toLowerCase().replaceAll(" ", "-")}`,
    name: `${product.name} — ${selectedOption.en}`,
    nameAr: `${product.nameAr} — ${selectedOption.ar}`,
    image: selectedOption.image || product.image
  } : product;
  return <article className={`product-card ${product.id?.startsWith("tobacco-collection") ? "tobacco-product-card" : ""}`}><div className="product-photo"><span className="product-tag">{lang === "ar" ? product.tagAr : product.tag}</span>{detailTo ? <Link className="product-photo-link" to={detailTo}><img src={product.image} alt={lang === "ar" ? product.nameAr : product.name} loading="lazy"/></Link> : <img src={product.image} alt={lang === "ar" ? product.nameAr : product.name} loading="lazy"/>}{detailTo && <Link className="product-notes-link" to={detailTo} aria-label={lang === "ar" ? "عرض نوتات العطر" : "View fragrance notes"} title={lang === "ar" ? "نوتات العطر" : "Fragrance notes"}><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3 3.5 20h17L12 3Z"/><path d="M8 15h8M9.5 12h5M11 9h2"/></svg></Link>}<button className="add-button" type="button" onClick={() => onAdd(selectedProduct)} aria-label={copy[lang].addToBag}>+</button></div>
    <div className="product-info"><div className="product-brand">{product.brand || "SOUL · PERFUMES"}</div><div className="product-name">{detailTo ? <Link to={detailTo}>{lang === "ar" ? product.nameAr : product.name}</Link> : (lang === "ar" ? product.nameAr : product.name)}</div>{(product.description || product.descriptionAr) && <p className="product-description">{lang === "ar" ? product.descriptionAr : product.description}</p>}{product.options && <label className="product-option-label"><span>{lang === "ar" ? "اختار النوع" : "Choose a scent"}</span><select value={selectedOption.en} onChange={(event) => setSelectedOption(product.options.find((option) => option.en === event.target.value))}>{product.options.map((option) => <option value={option.en} key={option.en}>{lang === "ar" ? option.ar : option.en}</option>)}</select></label>}{detailTo && <Link className="product-detail-link" to={detailTo}>{lang === "ar" ? "اكتشف العطر ←" : "Discover fragrance →"}</Link>}<div className="product-bottom"><span className="product-prices">{product.originalPriceAmount && <del>{lang === "ar" ? product.originalPriceAr : product.originalPrice}</del>}<strong>{lang === "ar" ? (product.priceAr || product.price || "السعر عند الطلب") : (product.price || "Price on request")}</strong></span><span className="product-rating">★★★★★</span></div></div></article>;
}
