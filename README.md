# Finora — الواجهة (Frontend)

مستشار مالي ذكي للبورصة المصرية. مشروع تخرج.

> **مهم:** كل الأسعار والأرقام في النسخة دي **بيانات توضيحية** مولّدة بالكود، والتحليل والمستشار الذكي **واجهة تجريبية** لحد ما يتضاف الموديل الخاص بالمشروع.

## التشغيل على جهازك

محتاج [Node.js](https://nodejs.org) إصدار 20 أو أحدث.

```bash
npm install
npm run dev
```

وافتح http://localhost:3000 (هيحوّلك لـ `/ar` تلقائياً).

على ويندوز ممكن تدوس دبل كليك على `start-demo.bat`.

لنسخة أسرع للعرض:

```bash
npm run build
npm start
```

## التقنيات

| الجزء | التقنية | ليه |
|---|---|---|
| الإطار | Next.js 16 (App Router) | الصفحات بتتعمل على السيرفر => SEO عالي وسرعة |
| اللغة | JavaScript (من غير TypeScript) | أسهل للفريق |
| التصميم | Tailwind CSS 4 | ألوان موحدة + وضع فاتح/داكن |
| الرسوم | TradingView Lightweight Charts | شموع وخطي |
| الأيقونات | lucide-react | |
| الثيم | next-themes | فاتح/داكن ويتحفظ |

## هيكل المشروع

```
src/
  app/
    [lang]/                 ← كل الصفحات تحت /ar أو /en
      (site)/               ← الصفحات العامة: الرئيسية، عن البيانات، تسجيل الدخول
      (app)/                ← مساحة العمل: لوحة التحكم، السوق، السهم، المحفظة، الأهداف، المستشار، الملف
    sitemap.js, robots.js   ← SEO
  components/
    views/                  ← محتوى كل صفحة
    app-shell.js            ← القائمة العلوية
    price-chart.js          ← الرسم البياني
    demo-store.js           ← بيانات المستخدم التجريبية (localStorage)
  dictionaries/ar.json, en.json  ← كل النصوص
  lib/
    demo-data.js            ← البيانات التوضيحية (غيّروه بالـ API الحقيقي)
    finance.js              ← كل الحسابات المالية (عوائد، تذبذب، محفظة، أهداف)
    i18n.js, seo.js, format.js
  proxy.js                  ← تحويل / إلى /ar أو /en حسب لغة المتصفح
```

## ربط الـ Backend (Python / FastAPI) لاحقاً

- `src/lib/demo-data.js`: استبدلوا الدوال (`getStock`, `getCandles`...) بـ `fetch` للـ API.
- `src/components/demo-store.js`: المعاملات والأهداف والملف الشخصي => `POST/GET` للـ API.
- `src/components/views/advisor-view.js`: الدالة `answer()` => `POST /api/advisor`.
- `src/components/views/stock-view.js`: مكوّن `Analysis` و `Evidence` => بيانات الاقتراحات والأخبار من الـ API.

## SEO

- كل صفحة ليها عنوان ووصف بالعربي والإنجليزي + `canonical` + `hreflang`.
- صفحة مستقلة لكل سهم (`/ar/stocks/COMI`) بتتعمل مسبقاً، مع بيانات منظمة (JSON-LD).
- `sitemap.xml` و `robots.txt` تلقائي. الصفحات الخاصة (المحفظة، الأهداف...) مش بتتأرشف.
- غيّروا `NEXT_PUBLIC_SITE_URL` في `.env` للدومين الحقيقي.
