# Smart Bullion FX — Deployment Readiness (প্রাথমিক)

## এই ZIP-এ করা পরিবর্তন
- Render Free Web Service-এর জন্য `render.yaml` যোগ করা হয়েছে।
- Node.js 22 নির্ধারণের জন্য `.node-version` যোগ করা হয়েছে।
- Windows সহ লোকাল রান, production build, deployment ও সীমাবদ্ধতা ব্যাখ্যা করে README হালনাগাদ করা হয়েছে।
- `.env.example` থেকে placeholder secret সরিয়ে নিরাপদ নমুনা রাখা হয়েছে।
- package metadata ও build/check scripts গুছিয়ে দেওয়া হয়েছে।

## যাচাই করা Source Code তথ্য
- React 19 + TypeScript + Vite 8
- Express 4 backend
- Lightweight Charts 5.x
- API endpoints: `/api/health`, `/api/market/quotes`, `/api/market/candles`, `/api/news`, `/api/calendar`
- Crypto market data-তে Binance public endpoint ব্যবহারের কোড আছে। XAUUSD/Forex-এর জন্য এখন optional Twelve Data server-side adapter যোগ করা হয়েছে; API key ও public redistribution/display অনুমতি না থাকলে এগুলো simulated-ই থাকবে।
- এই ZIP-এ কার্যকর persistent database বা user authentication integration পাওয়া যায়নি।

## গুরুত্বপূর্ণ সীমাবদ্ধতা
- এই পরিবেশে npm dependency install সময়সীমার মধ্যে শেষ হয়নি; তাই production build/lint সফল বলে দাবি করা হচ্ছে না। Deploy করার আগে GitHub/Render build log-এ পরীক্ষা আবশ্যক।
- Render Free Web Service একটি বিনামূল্যের পরীক্ষামূলক hosting পথ; inactivity-তে sleep এবং usage limits থাকতে পারে। Free plan/availability পরিবর্তন হতে পারে।
- Domain কেনা লাগবে না; Render-এর `onrender.com` subdomain ব্যবহার করা যাবে।
- XAUUSD/Forex provider adapter-এর কোড যোগ হয়েছে, কিন্তু API key এবং public redistribution/display license এখনো ব্যবহারকারীর পক্ষ থেকে সংযুক্ত/যাচাই করা হয়নি। তাই এই মুহূর্তে বাস্তব Gold/Forex feed চালু হয়েছে বলা যাবে না। Database, login, persistent demo history ও security hardening এখনো সম্পন্ন নয়।
- Public launch-এর আগে এগুলো বাস্তবায়ন ও পরীক্ষা করতে হবে।


## Market data adapter update (2026-12-11)
- Twelve Data adapter যোগ: XAU/USD, XAG/USD, EUR/USD, GBP/USD, USD/JPY, USD/CHF, AUD/USD, USD/CAD, NZD/USD এবং অতিরিক্ত কয়েকটি pair।
- Candle endpoint `/time_series`, quote endpoint `/quote`; API key শুধু server environment-এ থাকবে।
- `/api/market/data-status` endpoint যোগ হয়েছে।
- Local/private development preview-তে API key দিয়ে পরীক্ষা করা যায়। Production-এ provider adapter চালাতে `TWELVE_DATA_PUBLIC_DISPLAY_LICENSED=true` লাগবে; এটি কেবল তখনই true করা যাবে যখন provider আপনার নির্দিষ্ট plan-এ public redistribution/display লিখিতভাবে অনুমোদন করে।
- Build/test এই পরিবেশে এখনো সম্পূর্ণভাবে চালানো হয়নি; ZIP-টি local build সফল প্রমাণ করে না।
