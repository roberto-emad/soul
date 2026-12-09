import { useState } from "react";

export default function BrandLogo({ brand, className = "" }) {
  const [failed, setFailed] = useState(false);
  return <div className={`brand-logo ${className}`}>
    {!failed && <img src={brand.logo} alt={brand.logoAlt} onError={() => setFailed(true)} loading="lazy" />}
  </div>;
}
