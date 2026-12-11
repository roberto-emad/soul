import { Link } from "react-router-dom";
import Footer from "../components/Footer.jsx";

const content = {
  ar: {
    privacy: {
      title: "سياسة الخصوصية",
      intro: "نستخدم المعلومات التي تقدمها لإدارة حسابك وطلباتك والتواصل معك بشأنها.",
      points: [
        "قد تشمل المعلومات الاسم والبريد الإلكتروني ورقم الهاتف وعنوان أو محافظة التوصيل وتفاصيل الطلب.",
        "نستخدم هذه المعلومات لتأكيد الطلب وتجهيزه وتوصيله، ولإرسال تحديثات متعلقة به.",
        "يُرسل إيصال التحويل إلى واتساب خدمة العملاء لتأكيد العربون وربطه بطلبك.",
        "لطلب مساعدة بخصوص بياناتك، تواصل معنا عبر واتساب."
      ],
      contact: "اسألنا على واتساب",
      message: "السلام عليكم، عندي استفسار عن سياسة الخصوصية."
    },
    terms: {
      title: "الشروط والأحكام",
      intro: "توضح هذه الشروط طريقة الطلب والدفع والتوصيل في SOUL.",
      points: [
        "الأسعار بالجنيه المصري، وتظهر تكلفة الشحن عند اختيار المحافظة: ١٠٠ جنيه للقاهرة والجيزة و١٥٠ جنيه لباقي المحافظات.",
        "مدة التوصيل المتوقعة من ٧ إلى ١٠ أيام.",
        "يُدفع عربون ١٠٪ من إجمالي الطلب شامل الشحن مقدمًا، ويُدفع الباقي عند الاستلام.",
        "لا يمكن استبدال العطر المفتوح أو المستخدم أو استرجاعه لمجرد تغيير الرأي. إذا وصل المنتج معيبًا أو غير مطابق لوصفه، تواصل معنا لمعالجة المشكلة.",
        "للاستفسار عن طلب أو عن هذه الشروط، تواصل معنا عبر واتساب."
      ],
      contact: "تواصل معنا على واتساب",
      message: "السلام عليكم، عندي استفسار عن الشروط والأحكام."
    }
  },
  en: {
    privacy: {
      title: "Privacy policy",
      intro: "We use the information you provide to manage your account and orders and to contact you about them.",
      points: [
        "This may include your name, email address, phone number, delivery address or governorate, and order details.",
        "We use this information to confirm, prepare, and deliver orders and to send order-related updates.",
        "Transfer receipts are sent to customer support on WhatsApp so we can confirm the deposit and match it to your order.",
        "For help with your information, contact us on WhatsApp."
      ],
      contact: "Ask us on WhatsApp",
      message: "Hello, I have a question about the privacy policy."
    },
    terms: {
      title: "Terms and conditions",
      intro: "These terms explain how ordering, payment, and delivery work at SOUL.",
      points: [
        "Prices are in EGP. Shipping is EGP 100 for Cairo and Giza, and EGP 150 for other governorates.",
        "Estimated delivery time is 7–10 days.",
        "A 10% deposit of the order total, including shipping, is paid upfront. The remainder is due on delivery.",
        "Opened or used fragrances cannot be exchanged or returned for a change of mind. If an item arrives defective or differs from its description, contact us so we can address it.",
        "For questions about an order or these terms, contact us on WhatsApp."
      ],
      contact: "Contact us on WhatsApp",
      message: "Hello, I have a question about the terms and conditions."
    }
  }
};

export default function PolicyPage({ lang, type, showToast }) {
  const page = content[lang][type];
  const waLink = `https://wa.me/201042884140?text=${encodeURIComponent(page.message)}`;
  return <main className="policy-page section">
    <Link className="back-link policy-back" to="/">{lang === "ar" ? "العودة للمتجر" : "Back to store"}</Link>
    <article className="policy-card"><span className="eyebrow">SOUL · {type === "privacy" ? "PRIVACY" : "CUSTOMER CARE"}</span><h1>{page.title}</h1><p>{page.intro}</p><ul>{page.points.map((point) => <li key={point}>{point}</li>)}</ul><a className="outline-button" href={waLink} target="_blank" rel="noreferrer">{page.contact}</a></article>
    <Footer lang={lang} showToast={showToast}/>
  </main>;
}

