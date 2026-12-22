import { useEffect, useState } from "react";

const SALE_END = Date.parse("2027-01-01T00:00:00+02:00");

function getTimeLeft() {
  const secondsLeft = Math.max(0, Math.floor((SALE_END - Date.now()) / 1000));
  return {
    days: Math.floor(secondsLeft / 86400),
    hours: Math.floor((secondsLeft % 86400) / 3600),
    minutes: Math.floor((secondsLeft % 3600) / 60),
    seconds: secondsLeft % 60
  };
}

export default function SaleBanner({ lang }) {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft);

  useEffect(() => {
    const timer = window.setInterval(() => setTimeLeft(getTimeLeft()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const values = [timeLeft.days, timeLeft.hours, timeLeft.minutes, timeLeft.seconds]
    .map((value) => String(value).padStart(2, "0"));

  return <aside className="sale-banner" role="timer" aria-live="off" dir={lang === "ar" ? "rtl" : "ltr"}>
    <span>{lang === "ar" ? "خصم ١٥٪ على العطور · العرض ينتهي آخر السنة" : "15% off fragrances · offer ends at year end"}</span>
    <strong className="sale-countdown" aria-label={lang === "ar" ? "الوقت المتبقي للعرض" : "Time remaining in the sale"}>
      {values.map((value, index) => <span key={index}>{value}<small>{lang === "ar" ? ["يوم", "ساعة", "دقيقة", "ثانية"][index] : ["D", "H", "M", "S"][index]}</small></span>)}
    </strong>
  </aside>;
}
