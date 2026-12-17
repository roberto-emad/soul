# Robert Emad · روبرت عماد
**مطوّر واجهات ويب ومتاجر إلكترونية**  |  React · JavaScript · Vite · Supabase

أبني واجهات تسوّق بالعربية والإنجليزية، وأربط خطوات الشراء بحساب العميل ولوحة إدارة الطلبات.

## SOUL — متجر عطور
<p align="center"><img src="assets/images/hero-cutouts/powder-musk.png" width="22%" alt="Powder Musk"> <img src="assets/images/hero-cutouts/fearless.png" width="22%" alt="Fearless"> <img src="assets/images/hero-cutouts/match-number-5.png" width="22%" alt="Match Number 5"></p>

### من اختيار العطر لاستلام الطلب
- **تصفّح العطور** — يبدّل الزائر بين العطور المميزة، ويستكشف كل علامة تجارية، ويفتح صفحة مستقلة للمنتج.
- **العودة للسلة** — يحتفظ المتجر باختيارات الزائر على جهازه ويستعيدها عند تسجيل الدخول.
- **متابعة الطلب** — يراجع العميل طلباته من حسابه، ويستخدم صاحب المتجر صفحة منفصلة لإدارتها.

### داخل الكود
| الجزء | التنفيذ |
|---:|---:|
| [الصفحة الرئيسية](src/pages/HomePage.jsx) | عرض تفاعلي للعطور المميزة ومكوّنات قابلة لإعادة الاستخدام |
| [التنقّل والسلة](src/App.jsx) | إدارة حالة السلة ومسارات الصفحات باستخدام React Router |
| [الحساب والطلبات](src/pages/AuthPages.jsx) | تسجيل الدخول وإتمام الشراء وعرض الطلبات |
| [قاعدة البيانات](supabase/migrations) | سياسات الوصول لبيانات العملاء والتحقق من أسعار المنتجات |

[استعرض المشروع على GitHub](https://github.com/roberto-emad/soul) · [حسابي](https://github.com/roberto-emad)
