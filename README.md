# Califnco Water Purifier — E-Commerce Platform, Admin Panel & AI Social Automation

Complete **₹0-cost** technical assignment solution for **Califnco (Software Developer — Round 1)**.

## Repository Structure

```text
califnco-water-purifier/
├── mobile-app-flutter/         # Flutter (Dart) Android App — Customer, Dealer B2B, OSM Maps, Live Firebase
├── mobile-app/                 # React Native (Expo) Cross-Platform Version
├── admin-panel/                # React + Vite + Tailwind Admin Dashboard (Live on Vercel)
├── ai-automation/              # Daily AI Instagram + WhatsApp Status Automation (n8n + WAHA + Node Runner)
├── .github/workflows/          # ₹0 Cloud Daily Social Cron + Automated Flutter APK Release Builder
├── shared/                     # 56-Product Catalog JSON & shared domain types
└── firestore.rules             # Firebase Firestore Security Rules
```

---

## 1. Mobile App (`mobile-app-flutter/` — Flutter + Dart, Android)

- **Flutter Release APK Download:** https://github.com/badevarshitha-26/califnco-water-purifier-app/releases/download/flutter-apk-latest/app-release.apk

- **56+ Realistic Water Care Products** across **5 categories**:
  - RO & UV Water Purifiers (14)
  - Water Dispensers & Commercial Coolers (10)
  - RO Booster Pumps & Solenoid Valves (10)
  - RO Membranes, Sediment, Carbon, Alkaline/Copper & UV Filters (12)
  - Spares, TDS Meters, SMPS, Faucets, Housings & Tanks (10)
- **Customer Role**:
  - Search, category chips, price/rating sorting, wishlist, product detail with specifications
  - Cart & Checkout with **Razorpay Test Mode (`rzp_test_`)** and COD
  - **OpenStreetMap + Leaflet** interactive map pin picker + GPS (`expo-location`) + Nominatim / Geoapify geocoding (**₹0, no credit card**)
  - Live Order History with visual status stepper
  - **Service Booking** (Installation, Filter Replacement, RO Repair, AMC, TDS Check)
  - Push Notifications (`expo-notifications` + Firestore alerts) + **EmailJS** & **TextBee SMS**
- **Dealer Role (`role: "dealer"`)**:
  - Dedicated Dealer registration with **Business Name, GSTIN & City**
  - Pending Admin Approval gate that unlocks **Wholesale Pricing (28–42% off)** and **Bulk MOQ Ordering** (`MOQ`, `10`, `25`, `50` pcs quick presets + GST invoice) upon Admin approval
- **Bonus Polish (+5 pts)**:
  - **Image Lightbox / Zoom Modal** on product detail
  - **Full Dark Mode** toggle persisted via `AsyncStorage`
  - **Referral System** (unique referral code, native Share sheet, ₹500 referral wallet credit redeemable at checkout)
  - Smooth `LayoutAnimation` transitions

### Run & Download Mobile App (Android APK)
- **Direct Android `.apk` Download:** https://expo.dev/artifacts/eas/7rNrTJlO1Jk3LkKHgi_MqBeGIeE79IX3q_YcVE2LdAY.apk
- **Expo EAS Build Dashboard:** https://expo.dev/accounts/varshitha_bade_26/projects/califnco-water-purifier/builds/2a4c53fc-e271-451d-a8ea-58d8c1cac457
- **Demo Firebase Logins:**
  - Customer: `customer@califnco.com` / `Customer@123`
  - Approved Dealer (Wholesale): `dealer@califnco.com` / `Dealer@123`
  - Pending Dealer (Approval Flow): `pendingdealer@califnco.com` / `Dealer@123`

```bash
cd mobile-app
cp .env.example .env
npm install
npx expo start
# Build installable Android APK (free cloud build via Expo EAS):
npx eas-cli build -p android --profile preview
```

---

## 2. Admin Panel (`admin-panel/` — Deployed Live on Vercel)

- **Live URL**: https://califnco-admin-panel.vercel.app
- **Admin Login**: `admin@califnco.com` / `Admin@123` (or 1-click Reviewer Access)

- **Operations Overview**: Retail vs Wholesale revenue charts (Recharts), catalog breakdown, one-click **Seed 56 Products to Firestore**
- **Order Management**: Filter Customer vs Dealer Bulk orders, inspect Razorpay Payment ID & embedded **OpenStreetMap** delivery pin, update status (`Pending → Confirmed → Packed → Shipped → Delivered`) triggering Push + EmailJS + TextBee SMS
- **Dealer Approval Console**: Inspect dealer GSTIN/contact and one-click **Approve / Reject**
- **Service Desk**: Assign technicians & update installation/AMC ticket statuses with live map pin links
- **Catalog Manager**: Edit retail/wholesale pricing, stock levels, or add new SKUs
- **AI Social Bot Monitor**: View daily published Instagram & WhatsApp Status posts

### Run / Deploy Admin Panel on Vercel
```bash
cd admin-panel
cp .env.example .env
npm install
npm run dev      # Local preview at http://localhost:5173
npm run build    # Production build
npx vercel --prod
```

---

## 3. AI Daily Social Automation (`ai-automation/`)

Automates posting **1 unposted product daily** to **Instagram (Meta Graph API)** + **WhatsApp Status (WAHA Bonus)** with:
- **AI Caption + Hashtags**: Gemini 2.0 Flash OR Groq Llama 3.3 70B (free tiers)
- **AI Product Image**: Hugging Face Inference API (`FLUX.1-schnell`) with Pollinations.ai fallback
- **Public Hosting**: ImgBB / Cloudinary free tier
- **Zero-Cost Scheduling Options (Both Included!)**:
  1. **GitHub Actions Cron (`.github/workflows/daily-social-post.yml`)**: Runs automatically at **10:00 AM IST daily for ₹0** in the cloud without keeping a local PC/Docker server awake 24/7.
  2. **n8n + WAHA Docker Stack (`ai-automation/docker-compose.yml` + `n8n-workflow.json`)**: Ready-to-import visual n8n workflow + WAHA container for WhatsApp Status posting.

### Test Automation Locally
```bash
cd ai-automation
cp .env.example .env
npm run post:dry-run   # Generates AI post preview safely
npm run post:daily     # Publishes live to Instagram + WhatsApp Status (WAHA)
```

---

## Free-Tier Tool Choices & Alternatives
| Purpose | Tool Used | Reason / Note |
|---|---|---|
| Database & Auth | Firebase Auth + Firestore | ₹0 Spark plan |
| Product Images | Bundled studio assets + Vercel CDN + ImgBB/Cloudinary | ₹0 (avoids paid Firebase Storage) |
| Payments | Razorpay Test Mode (`rzp_test_`) | Zero KYC / ₹0 |
| Maps & Geocoding | OpenStreetMap + Leaflet + Nominatim / Geoapify | ₹0, no credit card (Google Maps alternative) |
| Email & SMS | EmailJS + TextBee | ₹0 free tiers |
| Daily Scheduler | GitHub Actions Cron + n8n Docker workflow | ₹0 cloud execution even when local Docker is offline |
| WhatsApp Status | WAHA (`devlikeapro/waha`) via Docker | Free open-source (+10 bonus pts) |
