export default function WhatsAppInquiry({ lang }) {
  const message = lang === "ar"
    ? "السلام عليكم، عندي استفسار عن عطور SOUL."
    : "Hello, I have a question about SOUL fragrances.";
  const label = lang === "ar" ? "استفسار واتساب" : "WhatsApp inquiry";

  return <a className="whatsapp-inquiry" href={`https://wa.me/201042884140?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" aria-label={label}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.4 11.8a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.3-4.8a8.4 8.4 0 1 1 16.1-3.9Z"/><path d="M8.7 8.2c.2-.5.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2.1.4 0 .6l-.5.7c-.2.2-.2.4 0 .6.5.9 1.3 1.7 2.2 2.2.2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.5.7c.3.1.4.3.4.5 0 .3-.1 1-.6 1.4-.5.5-1.2.7-1.9.5-1.1-.3-2.4-1-3.8-2.3-1.2-1.1-2.1-2.6-2.4-3.7-.2-.7 0-1.3.4-1.7Z"/></svg>
    <span>{label}</span>
  </a>;
}
