import { useState } from "react";
import { Link } from "react-router-dom";
import BrandLogo from "../components/BrandLogo.jsx";
import Footer from "../components/Footer.jsx";
import ProductCard from "../components/ProductCard.jsx";
import { brands, fragrances } from "../data.js";
import { copy } from "../translations.js";

function Hero({ lang }) {
  const [index, setIndex] = useState(0);
  const t = copy[lang];
  const activeIndex = index % fragrances.length;
  const item = fragrances[activeIndex];
  const go = (step) => setIndex((current) => (current + step + fragrances.length) % fragrances.length);
  return <section className="hero" id="home" aria-label={lang === "ar" ? "العطر المميز" : "Featured fragrance"}>
    <div className="hero-kicker">{t.heroKicker}</div><div className="hero-stage">
      <div className="note-column">{item.notes.slice(0, 2).map((note, i) => <span className="note-pill" key={`${index}-a-${i}`}>{lang === "ar" ? item.notesAr[i] : note}</span>)}</div>
      <div className="featured-image-wrap" data-brand={item.brand.toLowerCase()}><img className="featured-image" src={item.image} alt={t.featured}/></div>
      <div className="note-column">{item.notes.slice(2).map((note, i) => <span className="note-pill" key={`${index}-b-${i}`}>{lang === "ar" ? item.notesAr[i + 2] : note}</span>)}</div>
    </div><div className="hero-product-copy"><span className="hero-product-brand">{item.brand}</span><h1>{lang === "ar" ? item.nameAr : item.name}</h1><p className="hero-meta"><span className="hero-prices"><del>{lang === "ar" ? item.originalPriceAr : item.originalPrice}</del><strong>{lang === "ar" ? item.priceAr : item.price}</strong></span><span>·</span><span>{lang === "ar" ? item.longevityAr : item.longevity}</span></p>
      <div className="slider-controls"><button className="slider-arrow" type="button" onClick={() => go(-1)} aria-label="Previous">‹</button><span className="slide-count">{activeIndex + 1} / {fragrances.length}</span><button className="slider-arrow" type="button" onClick={() => go(1)} aria-label="Next">›</button></div>
    </div><a href="#brands" className="scroll-cue"><span></span><span>{t.heroScroll}</span></a>
  </section>;
}

function BrandSection({ lang }) {
  const t = copy[lang];
  return <section className="section brands-section" id="brands"><div className="section-heading"><span className="eyebrow">{t.brandsEyebrow}</span><h2>{t.brandsTitle}</h2><p>{t.brandsText}</p></div>
    <div className="brands-grid">{brands.map((brand, index) => <Link to={`/brands/${brand.id}`} className={`brand-card brand-card-${brand.id}`} key={brand.id}><span className="brand-card-index">0{index + 1}</span><BrandLogo brand={brand}/><span className="brand-card-name">{brand.name}</span><span className="brand-card-ar">{brand.arabicName}</span></Link>)}</div>
  </section>;
}

function AudienceSection({ lang, onAdd }) {
  const t = copy[lang];
  const [selectedGroup, setSelectedGroup] = useState("");
  const assignments = {
    forHer: ["ibraq:balas-rose", "ibraq:pink-diamond-sakura", "ibraq:purple-heart-diamond", "ibraq:diamond-burgundy-box", "ibraq:diamond-burgundy-single", "assaf:miss-arrogate-deluxe", "assaf:lip-stick", "assaf:first-night", "assaf:miss-gris-intense", "laverne:miss-laverne-bloom", "laverne:miss-laverne-garden-set", "laverne:miss-laverne-little-garden", "match:match-carora-girl", "match:match-number-5", "match:bridal-musk", "match:match-lina", "match:match-rouge"],
    forHim: ["ibraq:tobacco-collection-box", "ibraq:tobacco-collection-single", "ibraq:spicy-oud-proud-dose", "ibraq:malayan-lthr", "ibraq:turquoise-vetiver", "ibraq:mexican-tobacco", "ibraq:spanish-tobacco", "laverne:blue-laverne-elixir", "match:match-sauv", "match:match-million"],
    forAll: []
  };
  const assignedToHerOrHim = new Set([...assignments.forHer, ...assignments.forHim]);
  const removedFromShared = new Set(["laverne:fearless", "match:match-blue-horse"]);
  assignments.forAll = brands.flatMap((brand) => brand.products.filter((product) => {
    const key = `${brand.id}:${product.id}`;
    return !assignedToHerOrHim.has(key) && !removedFromShared.has(key);
  }).map((product) => `${brand.id}:${product.id}`));
  const cards = [{ key:"forHer",cta:"discoverCollection",className:"women-card",tag:"SOUL · HER" },{ key:"forHim",cta:"discoverCollectionHim",className:"men-card",tag:"SOUL · HIM" },{ key:"forAll",cta:"discoverCollectionAll",className:"unisex-card",tag:"SOUL · SHARED" }].map((card) => {
    const assigned = new Set(assignments[card.key]);
    const products = brands.flatMap((brand) => brand.products.filter((product) => assigned.has(`${brand.id}:${product.id}`)).map((product) => ({ ...product, brand: brand.name, brandId: brand.id })));
    return { ...card, products, preview: products[0]?.image };
  });
  const activeCard = cards.find((card) => card.key === selectedGroup);
  return <section className="section audience-section" id="finder"><div className="section-heading"><span className="eyebrow">{lang === "ar" ? "اعثر على عطرك" : "A SCENT FOR EVERY SOUL"}</span><h2>{t.audienceTitle}</h2><p>{t.audienceText}</p></div>
    <div className="audience-grid">{cards.map((card) => <button type="button" aria-pressed={selectedGroup === card.key} className={`audience-card ${card.className} ${selectedGroup === card.key ? "selected" : ""}`} style={card.preview ? { backgroundImage: `linear-gradient(0deg,rgba(22,5,8,.9),rgba(22,5,8,.08) 82%),url("${card.preview}")` } : undefined} onClick={() => setSelectedGroup(selectedGroup === card.key ? "" : card.key)} key={card.key}><span className="audience-overline">{card.tag}</span><span className="audience-title">{t[card.key]}</span><span className="audience-link">{card.products.length} {lang === "ar" ? "منتج" : "fragrances"} · {t[card.cta]} <b aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3 13 13 3M5 3h8v8"/></svg></b></span></button>)}</div>
    {activeCard && <div className="audience-selection" aria-live="polite"><div className="section-heading heading-row"><div><span className="eyebrow">{activeCard.tag}</span><h2>{t[activeCard.key]}</h2></div><button className="audience-clear" type="button" onClick={() => setSelectedGroup("")}>{lang === "ar" ? "إخفاء" : "Close"} ×</button></div><div className="product-grid">{activeCard.products.map((product) => <ProductCard key={`${product.brandId}:${product.id}`} product={{ ...product, tag: t.featured, tagAr: t.featured }} lang={lang} onAdd={onAdd} detailTo={product.profile || product.collectionItems ? `/brands/${product.brandId}/products/${product.id}` : undefined}/>)}</div></div>}
  </section>;
}

function Bestsellers({ lang, onAdd }) {
  const t = copy[lang];
  const featuredIds = [["ibraq", "powder-musk"], ["assaf", "dangerous-arrogate"], ["laverne", "fearless"], ["match", "match-number-5"]];
  const bestsellers = featuredIds.map(([brandId, productId]) => {
    const brand = brands.find((entry) => entry.id === brandId);
    const product = brand?.products.find((entry) => entry.id === productId);
    return product ? { ...product, brand: brand.name, brandId } : null;
  }).filter(Boolean);
  return <section className="section bestsellers-section" id="bestsellers"><div className="section-heading heading-row"><div><span className="eyebrow">{t.bestEyebrow}</span><h2>{t.bestsTitle}</h2></div><a className="underlined-link" href="#brands">{t.viewAll}<svg className="link-arrow-icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13 13 3M5 3h8v8"/></svg></a></div><div className="product-grid">{bestsellers.map((product) => <ProductCard key={`${product.brandId}:${product.id}`} product={{ ...product, tag: t.featured, tagAr: t.featured }} lang={lang} onAdd={onAdd} detailTo={product.profile || product.collectionItems ? `/brands/${product.brandId}/products/${product.id}` : undefined}/>)}</div></section>;
}

function ClosingBanner({ lang }) {
  const t = copy[lang];
  return <section className="closing-banner" id="about"><span className="closing-mark">S</span><div><span className="eyebrow">{t.closingEyebrow}</span><h2>{t.closingTitle}</h2></div><a href="#brands" className="outline-button">{t.exploreScents}<svg className="link-arrow-icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13 13 3M5 3h8v8"/></svg></a></section>;
}

export default function HomePage({ lang, onAdd, showToast }) {
  return <main><Hero lang={lang}/><BrandSection lang={lang}/><AudienceSection lang={lang} onAdd={onAdd}/><Bestsellers lang={lang} onAdd={onAdd}/><ClosingBanner lang={lang}/><Footer lang={lang} showToast={showToast}/></main>;
}

