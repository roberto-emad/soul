import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import Footer from "../components/Footer.jsx";
import { brands } from "../data.js";

const labels = {
    ar: {
    back: "العودة للعطور", performance: "الأداء العطري · تقدير تقريبي", individualPerformance: "الأداء خاص بهذا العطر", sharedPerformance: "الأداء مشترك بين عطور البوكس", longevity: "الثبات", sillage: "الفوحان", hours: "ساعة", families: "عائلة العطر", inspired: "مستوحى من", notes: "الهرم العطري", notesHint: "اضغط على أي نوتة لتتعرف عليها", top: "العليا", heart: "القلب", base: "القاعدة", topTime: "أول 15 دقيقة", heartTime: "من 15 دقيقة إلى 3 ساعات", baseTime: "3 ساعات وأكثر", selectedNote: "النوتة المختارة", boxContents: "محتويات البوكس", scentProfiles: "أنواع المسك ونوتاتها", boxHint: "تشكيلة من ٩ عطور توباكو، ٢٠ مل لكل عطر", muskBoxHint: "٥ عطور مسك مختلفة، ولكل نوع نوتاته وأداؤه التقديري.", muskSingleHint: "اختار نوع واحد بسعر ٤٠٠ جنيه؛ التفاصيل والنوتات لكل نوع تحت.", gardenBoxHint: "بوكس هدايا جاردن بعطر رئيسي ومجموعة عطور مصغّرة.", littleGardenHint: "ميس لافيرن ١٠٠ مل مع مجموعة Great Garden الاستكشافية (٩ عطور × ٢٥ مل).", miniSetHint: "خمسة عطور مصغّرة مع حافظة للحمل. لكل عطر نوتاته وأداؤه الخاص.", add: "أضف إلى الحقيبة", disclaimer: "تقدير إرشادي من SOUL، وليس قياسًا رسميًا من الشركة. يختلف الأداء حسب البشرة والطقس وطريقة الاستخدام.", price: "السعر عند الطلب", missing: "تفاصيل هذا العطر غير متاحة بعد."
  },
    en: {
    back: "Back to fragrances", performance: "Fragrance performance · approximate", individualPerformance: "Performance for this fragrance", sharedPerformance: "Performance shared across this box", longevity: "Longevity", sillage: "Projection", hours: "hrs", families: "Fragrance family", inspired: "Inspired by", notes: "Fragrance pyramid", notesHint: "Select a note to explore it", top: "Top", heart: "Heart", base: "Base", topTime: "First 15 minutes", heartTime: "15 minutes to 3 hours", baseTime: "3 hours and after", selectedNote: "Selected note", boxContents: "Inside the box", scentProfiles: "Musk options and notes", boxHint: "A set of 9 Tobacco fragrances, 20ml each", muskBoxHint: "Five different musk fragrances, each with its own notes and estimated performance.", muskSingleHint: "Choose one fragrance for EGP 400; each scent's notes are listed below.", gardenBoxHint: "A Garden gift set with a featured fragrance and a miniature selection.", littleGardenHint: "Miss Laverne 100ml with the Great Garden discovery set (9 fragrances × 25ml).", miniSetHint: "Five miniature fragrances with a carry holder. Each scent has its own notes and performance.", add: "Add to bag", disclaimer: "SOUL’s indicative estimate, not an official brand measurement. Performance varies by skin, weather, and application.", price: "Price on request", missing: "Details for this fragrance are not available yet."
  }
};

function Metric({ title, value, score, lang }) {
  return <div className="perfume-metric"><span className="perfume-metric-label">{title}</span><strong>{value}</strong><span className="metric-bars" aria-hidden="true">{Array.from({ length: 5 }, (_, index) => <i className={index < score ? "filled" : ""} key={index}/>)}</span></div>;
}

function CollectionDetail({ detail, lang, t, selectedNote, setSelectedNote }) {
  const profile = detail.profile;
  const list = (en, ar) => lang === "ar" ? ar : en;
  if (!profile) return null;
  return <article className="box-fragrance-notes" key={detail.name}>
    <h3>{lang === "ar" ? detail.nameAr : detail.name}</h3>
    {detail.description && <p className="detail-description box-item-description">{lang === "ar" ? detail.descriptionAr : detail.description}</p>}
    <div className="performance-heading">{t.performance}<span>{t.individualPerformance}</span></div>
    <div className="performance-grid">
      <Metric title={t.sillage} value={list(profile.sillage, profile.sillageAr)} score={profile.sillageScore} lang={lang}/>
      <Metric title={t.longevity} value={list(profile.longevity, profile.longevityAr)} score={profile.longevityScore} lang={lang}/>
    </div>
    <div className="performance-heading box-notes-heading">{t.notes}<span>{t.notesHint}</span></div>
    {[["top", t.top, t.topTime], ["heart", t.heart, t.heartTime], ["base", t.base, t.baseTime]].map(([key, heading, time]) => <div className="pyramid-row" key={key}>
      <div className="pyramid-row-heading"><strong>{heading}</strong><span>{time}</span></div>
      <div className="pyramid-notes">{(list(profile[key], profile[`${key}Ar`]) || []).map((note, index) => <button type="button" className={`pyramid-note ${selectedNote === note ? "selected" : ""}`} key={note} onClick={() => setSelectedNote(selectedNote === note ? "" : note)} aria-pressed={selectedNote === note}><i className={`note-orb tone-${index % 5}`} aria-hidden="true"/>{note}</button>)}</div>
    </div>)}
  </article>;
}

export default function ProductPage({ lang, onAdd, showToast }) {
  const { brandId, productId } = useParams();
  const t = labels[lang];
  const [selectedNote, setSelectedNote] = useState("");
  const [activeImage, setActiveImage] = useState("");
  const [selectedOptionId, setSelectedOptionId] = useState("");
  const brand = brands.find((item) => item.id === brandId);
  const product = brand?.products.find((item) => item.id === productId);
  const selectedOption = product?.options?.find((option) => option.en === selectedOptionId) || product?.options?.[0];
  const cartProduct = selectedOption ? {
    ...product,
    productId: product.id,
    id: `${product.id}-${selectedOption.en.toLowerCase().replaceAll(" ", "-")}`,
    name: `${product.name} — ${selectedOption.en}`,
    nameAr: `${product.nameAr} — ${selectedOption.ar}`,
    image: selectedOption.image || product.image
  } : product;
  const profile = product?.profile;
  if (!brand || !product) return <main className="not-found"><h1>404</h1><Link className="outline-button" to="/">{t.back}</Link></main>;

  const name = lang === "ar" ? product.nameAr : product.name;
  const productImages = product.gallery || [product.image];
  const displayedImage = productImages.includes(activeImage) ? activeImage : product.image;
  const boxHint = product.id === "tobacco-collection-box" ? t.boxHint
    : product.id === "musk-collection-box" ? t.muskBoxHint
      : product.id === "musk-collection-single" ? t.muskSingleHint
    : product.id === "miss-laverne-garden-set" ? t.gardenBoxHint
      : product.id === "miss-laverne-little-garden" ? t.littleGardenHint
        : product.id === "laverne-mini-garden-set" ? t.miniSetHint
          : lang === "ar" ? "ثلاثة عطور مميزة من مجموعة Diamond Collection." : "Three signature fragrances from the Diamond Collection.";
  const families = lang === "ar" ? profile?.familyAr : profile?.family;
  const list = (en, ar) => lang === "ar" ? ar : en;
  const collectionProducts = (product.collectionProductIds || [])
    .map((id) => brand.products.find((item) => item.id === id))
    .filter((item) => item?.profile);
  const performanceGroups = collectionProducts.reduce((groups, item) => {
    const profile = item.profile;
    const key = JSON.stringify([profile.longevity, profile.longevityAr, profile.sillage, profile.sillageAr, profile.longevityScore, profile.sillageScore]);
    const group = groups.find((candidate) => candidate.key === key);
    if (group) group.products.push(item);
    else groups.push({ key, profile, products: [item] });
    return groups;
  }, []);
  return <main className="product-detail-page">
    <section className="product-detail-layout">
      <Link className="product-detail-back" to={`/brands/${brandId}`}>← {t.back}</Link>
      <div className="detail-gallery"><div className="detail-photo"><img src={displayedImage} alt={name}/></div>{productImages.length > 1 && <div className="detail-thumbnails">{productImages.map((image, index) => <button className={displayedImage === image ? "active" : ""} type="button" onClick={() => setActiveImage(image)} aria-label={lang === "ar" ? `عرض الصورة ${index + 1}` : `View image ${index + 1}`} key={image}><img src={image} alt=""/></button>)}</div>}</div>
      <div className="detail-content">
        <span className="eyebrow detail-brand">{brand.name}</span>
        <h1>{name}</h1>
        <p className="detail-price">{product.originalPriceAmount && <del>{lang === "ar" ? product.originalPriceAr : product.originalPrice}</del>}<strong>{lang === "ar" ? (product.priceAr || product.price || t.price) : (product.price || t.price)}</strong></p>
        <p className="detail-description">{lang === "ar" ? product.descriptionAr : product.description}</p>
        {product.options && <label className="product-option-label"><span>{lang === "ar" ? "اختار نوع المسك" : "Choose a musk"}</span><select value={selectedOption?.en || ""} onChange={(event) => setSelectedOptionId(event.target.value)}>{product.options.map((option) => <option value={option.en} key={option.en}>{lang === "ar" ? option.ar : option.en}</option>)}</select></label>}
        {profile ? <>
          <div className="performance-heading">{t.performance}<span>ⓘ</span></div>
          <div className="performance-grid">
            <Metric title={t.sillage} value={list(profile.sillage, profile.sillageAr)} score={profile.sillageScore} lang={lang}/>
            <Metric title={t.longevity} value={list(profile.longevity, profile.longevityAr)} score={profile.longevityScore} lang={lang}/>
          </div>
          <div className="profile-chips family-chips">{families?.map((family) => <span key={family}>{family}</span>)}</div>
          {profile.inspiration && <div className="inspired-box"><span>{t.inspired}</span><strong>{list(profile.inspiration, profile.inspirationAr)}</strong></div>}
          <section className="fragrance-pyramid" aria-labelledby="pyramid-title">
            <h2 id="pyramid-title">{t.notes}</h2><p className="pyramid-hint">{t.notesHint}</p>
            {[["top", t.top, t.topTime], ["heart", t.heart, t.heartTime], ["base", t.base, t.baseTime]].map(([key, title, time]) => {
              const notes = list(profile[key], profile[`${key}Ar`]) || [];
              return <div className="pyramid-row" key={key}><div className="pyramid-row-heading"><strong>{title}</strong><span>{time}</span></div><div className="pyramid-notes">{notes.map((note, index) => <button type="button" className={`pyramid-note ${selectedNote === note ? "selected" : ""}`} key={note} onClick={() => setSelectedNote(selectedNote === note ? "" : note)} aria-pressed={selectedNote === note}><i className={`note-orb tone-${index % 5}`} aria-hidden="true"/>{note}</button>)}</div></div>;
            })}
            {selectedNote && <p className="selected-note" aria-live="polite"><span>{t.selectedNote}:</span> {selectedNote}</p>}
          </section>
          <p className="performance-disclaimer">{t.disclaimer}</p>
        </> : product.collectionItems ? <section className="fragrance-pyramid box-contents"><h2>{product.id === "musk-collection-single" ? t.scentProfiles : t.boxContents}</h2><p className="pyramid-hint">{boxHint}</p><div className="pyramid-notes">{(lang === "ar" ? product.collectionItemsAr : product.collectionItems).map((item) => <span className="pyramid-note" key={item}>{item}</span>)}</div>{performanceGroups.filter((group) => group.products.length > 1).map((group) => <div className="shared-box-performance" key={group.key}><div className="performance-heading">{t.performance}<span>{t.sharedPerformance}: {group.products.map((sharedItem) => lang === "ar" ? sharedItem.nameAr : sharedItem.name).join(" · ")}</span></div><div className="performance-grid"><Metric title={t.sillage} value={list(group.profile.sillage, group.profile.sillageAr)} score={group.profile.sillageScore} lang={lang}/><Metric title={t.longevity} value={list(group.profile.longevity, group.profile.longevityAr)} score={group.profile.longevityScore} lang={lang}/></div></div>)}{collectionProducts.map((item) => {
          const itemName = lang === "ar" ? item.nameAr : item.name;
          const itemProfile = item.profile;
          const itemPerformanceGroup = performanceGroups.find((group) => group.products.some((groupItem) => groupItem.id === item.id));
          return <article className="box-fragrance-notes" key={item.id}><h3>{itemName}</h3><p className="detail-description box-item-description">{lang === "ar" ? item.descriptionAr : item.description}</p>{itemPerformanceGroup?.products.length === 1 && <><div className="performance-heading">{t.performance}<span>{t.individualPerformance}</span></div><div className="performance-grid"><Metric title={t.sillage} value={list(itemProfile.sillage, itemProfile.sillageAr)} score={itemProfile.sillageScore} lang={lang}/><Metric title={t.longevity} value={list(itemProfile.longevity, itemProfile.longevityAr)} score={itemProfile.longevityScore} lang={lang}/></div></>}<div className="performance-heading box-notes-heading">{t.notes}<span>{t.notesHint}</span></div>{[["top", t.top, t.topTime], ["heart", t.heart, t.heartTime], ["base", t.base, t.baseTime]].map(([key, heading, time]) => {
            const notes = list(itemProfile[key], itemProfile[`${key}Ar`]) || [];
            return <div className="pyramid-row" key={key}><div className="pyramid-row-heading"><strong>{heading}</strong><span>{time}</span></div><div className="pyramid-notes">{notes.map((note, index) => <button type="button" className={`pyramid-note ${selectedNote === note ? "selected" : ""}`} key={note} onClick={() => setSelectedNote(selectedNote === note ? "" : note)} aria-pressed={selectedNote === note}><i className={`note-orb tone-${index % 5}`} aria-hidden="true"/>{note}</button>)}</div></div>;
          })}</article>;
        })}{product.collectionDetails?.map((detail) => <CollectionDetail detail={detail} lang={lang} t={t} selectedNote={selectedNote} setSelectedNote={setSelectedNote} key={detail.name}/>)}{selectedNote && <p className="selected-note" aria-live="polite"><span>{t.selectedNote}:</span> {selectedNote}</p>}</section> : <p className="detail-missing">{t.missing}</p>}
        <button className="detail-add-button" type="button" onClick={() => onAdd({ ...cartProduct, brand: brand.name })}>{t.add}</button>
      </div>
    </section>
    <Footer lang={lang} showToast={showToast}/>
  </main>;
}
