import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import BrandLogo from "../components/BrandLogo.jsx";
import Footer from "../components/Footer.jsx";
import ProductCard from "../components/ProductCard.jsx";
import { brands } from "../data.js";
import { copy } from "../translations.js";

function SearchIcon() { return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.5 15.5 4.2 4.2"/></svg>; }

export default function BrandPage({ lang, onAdd, showToast }) {
  const { brandId } = useParams();
  const t = copy[lang];
  const brand = brands.find((item) => item.id === brandId);
  const [query, setQuery] = useState("");
  const products = useMemo(() => brand?.products.filter((product) => `${product.name} ${product.nameAr}`.toLowerCase().includes(query.toLowerCase())) ?? [], [brand, query]);
  if (!brand) return <main className="not-found"><h1>404</h1><Link className="outline-button" to="/#brands">{t.backToBrands}</Link></main>;
  return <main className="brand-page">
    <section className={`brand-hero brand-hero-${brand.id}`}><Link to="/#brands" className="back-link">← {t.backToBrands}</Link><BrandLogo brand={brand} className="brand-page-logo"/><p>{lang === "ar" ? brand.tagline.ar : brand.tagline.en}</p></section>
    <section className="section brand-catalog"><div className="section-heading heading-row"><div><span className="eyebrow">{brand.name}</span><h1>{t.collection}</h1></div><label className="catalog-search"><span className="sr-only">{t.search}</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.searchPlaceholder}/><SearchIcon/></label></div>
      {products.length ? <><p className="catalog-count">{products.length} {t.productCount}</p><div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={{...product, brand: brand.name, tag: t.featured, tagAr: t.featured}} lang={lang} onAdd={onAdd} detailTo={product.profile || product.collectionItems ? `/brands/${brand.id}/products/${product.id}` : undefined}/>)}</div></> : <p className="empty-results">{t.noProducts}</p>}
    </section><Footer lang={lang} showToast={showToast}/>
  </main>;
}
