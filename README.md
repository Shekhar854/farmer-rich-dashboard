# 🌱 Kisan Samriddhi — Farmer Rich Dashboard

A complete **MERN stack** (MongoDB + Express + React + Node.js) dashboard that helps a farmer become financially stronger: track crops, income, expenses and profit, check mandi (market) prices before selling, and list produce for buyers — behind a proper login/logout **authentication wall**, with **three separate databases**.

> **Scope note:** This is the full-stack part only. There is intentionally **no AI model / AI feature** in this project.

The UI is built for beginners: big buttons, simple Hindi + English labels (e.g. “💰 Paisa / पैसा”), large readable text, and a mobile-responsive layout.

---

## 1. Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Frontend | React 18 + Vite + React Router | Fast dev server, component UI, protected client routes |
| Backend | Node.js + Express | REST APIs, middleware-based auth wall |
| Database | MongoDB + Mongoose | Flexible schemas, three separate connections/databases |
| Auth | bcryptjs + JWT in `httpOnly` cookie + DB sessions | Passwords never stored in plain text; logout really revokes the session |
| Validation | express-validator | Request validation on every write API |
| Config | dotenv (`.env.example` provided) | Secrets stay out of git |

---

## 2. Architecture

```text
┌──────────────────────────── CLIENT (React + Vite) ────────────────────────────┐
│  Login / Register ──► AuthContext (/api/auth/me) ──► ProtectedRoute           │
│  Pages: Dashboard · Crops · Finance · Market (Mandi) · My Farm                │
│  fetch() with credentials:'include'  (browser sends httpOnly cookie)          │
└──────────────────────────────────┬────────────────────────────────────────────┘
                                   │  REST / JSON  (/api/*)
┌──────────────────────────────────▼────────────────────────────────────────────┐
│                         SERVER (Node.js + Express)                            │
│  cors(credentials) → express.json → cookieParser                               │
│  Routes → validate (express-validator) → protect (auth wall) → Controllers    │
│  Central error handler + 404 handler                                          │
└──────────────┬───────────────────────┬────────────────────────┬───────────────┘
               │ createConnection      │ createConnection       │ createConnection
┌──────────────▼──────────┐ ┌──────────▼──────────────┐ ┌───────▼───────────────┐
│  auth_db                │ │  farm_db                │ │  market_db            │
│  • users                │ │  • farms                │ │  • mandiprices        │
│  • sessions             │ │  • crops                │ │  • listings           │
│  (identity & security)  │ │  • transactions         │ │  (shared market data) │
│                         │ │  (farmer's private data)│ │                       │
└─────────────────────────┘ └─────────────────────────┘ └───────────────────────┘
```

### Why three separate databases?

1. **Security isolation** — passwords/session hashes live in `auth_db`, away from business data.
2. **Privacy boundary** — `farm_db` holds one farmer's private records; every query is scoped by `ownerId`.
3. **Independent scaling** — `market_db` (prices + listings) is shared, read-heavy data; it can move to its own cluster/cache later without touching auth or farm data.
4. Locally, all three run on one MongoDB server with different database names. In production, each `*_DB_URI` can point to a different cluster — no code change needed.

Cross-database references are stored as plain `ObjectId` values (`ownerId`, `sellerId`) instead of Mongoose `ref`/populate, because populate does not work across connections. Ownership is always enforced in the controller query (e.g. `Crop.findOne({ _id, ownerId: req.user._id })`), so a farmer can never read or delete another farmer's data.

---

## 3. Database Schemas

### auth_db

**users**

| Field | Type | Notes |
|---|---|---|
| name | String | required |
| phone | String | required, unique, 10-digit Indian mobile (login id) |
| email | String | optional, unique (sparse) |
| passwordHash | String | bcrypt hash, `select: false` |
| role | enum | `farmer` \| `admin` |
| language | enum | `hi` \| `en` |
| isActive | Boolean | soft-disable account |
| lastLoginAt | Date | |
| createdAt / updatedAt | Date | timestamps |

**sessions**

| Field | Type | Notes |
|---|---|---|
| userId | ObjectId | owner of the session |
| tokenHash | String | SHA-256 hash of JWT (raw token never stored), unique |
| userAgent / ipAddress | String | device info |
| expiresAt | Date | TTL index auto-deletes expired sessions |
| revokedAt | Date | set on logout → token stops working immediately |

### farm_db

**farms** — `ownerId` (unique), `farmName`, `village`, `district`, `state`, `totalLandAcres`, `soilType` (enum), `irrigationType` (enum), timestamps.

**crops** — `ownerId`, `farmId`, `cropName`, `season` (`kharif`/`rabi`/`zaid`), `areaAcres`, `sowingDate`, `expectedHarvestDate`, `expectedYieldQuintal`, `status` (`planned`→`sown`→`growing`→`ready`→`harvested`→`sold`), `notes`, timestamps.

**transactions** — `ownerId`, `farmId`, `cropId` (optional), `type` (`income`/`expense`), `category` (`seed`, `fertilizer`, `pesticide`, `labour`, `irrigation`, `transport`, `equipment`, `crop_sale`, `subsidy`, `other`), `title`, `amount`, `date`, `paymentMode` (`cash`/`upi`/`bank`/`credit`), `notes`, timestamps.

### market_db

**mandiprices** — `commodity`, `commodityHindi`, `market`, `district`, `state`, `minPricePerQuintal`, `maxPricePerQuintal`, `modalPricePerQuintal`, `arrivalDate`, `source`, timestamps. Compound index on `{ commodity, market, arrivalDate }`.

**listings** — `sellerId`, `sellerName`, `sellerPhone`, `cropName`, `quantityQuintal`, `expectedPricePerQuintal`, `village`, `district`, `quality` (`premium`/`good`/`average`), `status` (`active`/`sold`/`paused`), `description`, timestamps.

---

## 4. Authentication Wall (how it works)

```text
Register/Login
  └─► bcrypt.compare / bcrypt.hash (12 rounds)
  └─► create Session row in auth_db
  └─► sign JWT { sub: userId, sid: sessionId, role }  (7 days)
  └─► store SHA-256(JWT) in the session row
  └─► send JWT as httpOnly cookie (JavaScript cannot read it → XSS-safe)

Every protected request
  └─► protect middleware: verify JWT signature + expiry
  └─► check live session in auth_db (not revoked, not expired, hash matches)
  └─► load active user → req.user → controller

Logout
  └─► session.revokedAt = now  +  cookie cleared
  └─► even a copied token is now useless

Client side
  └─► AuthContext calls GET /api/auth/me on load
  └─► ProtectedRoute redirects to /login when there is no user
```

Phone number is the login id because many farmers may not use email regularly.

---

## 5. API Endpoints

Base URL: `http://localhost:5000/api` · All endpoints except register/login/health require the auth cookie.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | API health check |
| POST | `/auth/register` | Create account + farm profile, sets cookie |
| POST | `/auth/login` | Login with phone + password |
| POST | `/auth/logout` | Revoke session, clear cookie |
| GET | `/auth/me` | Current user + farm (session check) |
| GET | `/dashboard` | Income, expense, profit, counts, recent entries, top mandi prices, monthly totals |
| GET / PUT | `/farm` | Get / update farm profile |
| GET / POST | `/crops` | List / add crops |
| PUT / DELETE | `/crops/:id` | Update / delete own crop |
| GET / POST | `/transactions` | List (`?type=income\|expense`) / add income-expense |
| DELETE | `/transactions/:id` | Delete own transaction |
| GET | `/market/prices?search=gehu` | Mandi prices with search |
| GET | `/market/live-prices?state=Uttar Pradesh&commodity=&limit=100` | Daily government mandi rates (data.gov.in / Agmarknet), saved to `market_db`; falls back to saved rates |
| GET | `/market/live-prices/summary?state=Uttar Pradesh` | Per-commodity average modal price + min/max for charting |
| POST | `/market/prices` | Add a mandi price (manual entry) |
| GET | `/market/listings` | All active produce listings (`?mine=true` for own) |
| POST | `/market/listings` | Create sell listing |
| PUT / DELETE | `/market/listings/:id` | Update (e.g. mark sold) / delete own listing |

Responses follow one shape: `{ success: true, ... }` or `{ success: false, message }` with proper HTTP status codes (400 validation, 401 unauthenticated, 404 not found, 409 duplicate).

---

## 6. Project Structure

```text
farmer-rich-dashboard/
├── client/                     # React + Vite frontend
│   ├── .env.example
│   ├── index.html
│   ├── vite.config.js          # dev proxy /api → localhost:5000
│   └── src/
│       ├── api.js              # fetch wrapper (credentials included)
│       ├── App.jsx             # routes
│       ├── main.jsx
│       ├── styles.css          # modern, big-button, responsive UI
│       ├── context/AuthContext.jsx
│       ├── components/         # Layout (sidebar), ProtectedRoute
│       └── pages/              # Login, Register, Dashboard, Crops, Finance, Market, Profile
├── server/                     # Express + Node backend
│   ├── .env.example
│   └── src/
│       ├── server.js           # entry: connect DBs, listen
│       ├── app.js              # express app, CORS, routes, error handlers
│       ├── config/db.js        # 3 separate Mongoose connections
│       ├── models/
│       │   ├── auth/           # User, Session        → auth_db
│       │   ├── farm/           # Farm, Crop, Transaction → farm_db
│       │   └── market/         # MandiPrice, Listing  → market_db
│       ├── middleware/         # auth (wall), validate, errorHandler
│       ├── controllers/        # auth, farm/dashboard, crop, transaction, market
│       ├── routes/             # auth, farm, crop, transaction, market
│       ├── utils/              # ApiError, asyncHandler, token/session helpers
│       └── scripts/seed.js     # demo farmer + mandi prices + sample data
├── package.json                # root helper scripts
├── .gitignore
└── README.md
```

---

## 7. Setup & Run

### Prerequisites
- Node.js 18+
- MongoDB running locally (`mongodb://127.0.0.1:27017`) **or** MongoDB Atlas URIs

### Steps

```bash
# 1. Install everything
npm run install:all

# 2. Environment files
cp server/.env.example server/.env     # set a strong JWT_SECRET
cp client/.env.example client/.env

# 3. Seed demo data (demo farmer + mandi prices)
npm run seed

# 4. Run backend (terminal 1)  → http://localhost:5000
npm run dev:server

# 5. Run frontend (terminal 2) → http://localhost:5173
npm run dev:client
```

### Demo login

```text
Phone:    9876543210
Password: demo123
```

The demo farmer is **Rishi Pratap Singh**, a poor small farmer with only
2 acre in Rampur, Hardoi. His account comes with 4 crops (dhan sold, gehu,
sarson, aalu), 6 months of small income/expense entries (kul kamai
~₹49,700, kharcha ~₹40,000, munafa ~₹9,700) and 3 sell listings, so the
dashboard looks alive immediately. Five more poor farmers are seeded too —
Shubh Adit Pandey (9876543211), Samay Gupta (9876543212), Saiyam Sharma
(9876543213), Pritam Agrahari (9876543214) and Shekhar Thathera
(9876543215), all with password `demo123` — each with his own farm, crops,
hisab-kitab and sell listings, so the Market page shows all six farmers
selling. In production the demo accounts and their data are created
automatically on first demo login — no seed run needed there.

> Seed prices are demo data for development. Live daily rates are the government
> **Agmarknet** mandi dataset published on data.gov.in ("Current Daily Price of
> Various Commodities from Various Markets (Mandi)", Ministry of Agriculture),
> updated once daily. They work **without any API key** through the free keyless
> API at `api.dharun.dev` (same Agmarknet data, Government Open Data License -
> India). Optionally, set a free official key from data.gov.in as
> `DATA_GOV_API_KEY` in `server/.env` (and in Vercel/Render environment
> variables) to fetch directly from data.gov.in — never commit the key. Fetched
> rates are cached for 6 hours and upserted into `market_db`; if both APIs are
> unreachable, the latest saved rates are returned.

---

## 8. Features

- 🔐 Register / login / logout with a real authentication wall (server middleware + client ProtectedRoute)
- 🏠 Dashboard: income, expense, profit cards, income-vs-expense bar chart, recent entries, top mandi prices
- 🌾 Crops: add crops with season, area, sowing/harvest dates, expected yield, status tracking
- 💰 Finance: income/expense tracker with categories (seed, fertilizer, labour, crop sale, subsidy…), payment modes, live profit summary
- 🏪 Mandi: searchable mandi prices (min/max/modal per quintal, Hindi + English names)
- 📣 Sell listings: farmer lists produce with quantity and expected price; buyers see name, village and phone; mark as sold
- 👨‍🌾 Farm profile: village, district, land, soil type, irrigation type
- 📱 Beginner-friendly, mobile-responsive UI with big touch targets and Hindi + English labels

---

## 9. Interview Explanation Points

1. **Problem → product:** A farmer earns more when he knows his real profit, the current mandi price, and can sell directly. The dashboard covers exactly those three loops: *track money, check price, sell produce.*
2. **Why MERN:** One language (JavaScript) across the stack, JSON end-to-end, huge ecosystem, and MongoDB's flexible schema fits varied farm data.
3. **Separate databases:** Auth, private farm data and shared market data have different security and scaling needs, so they are separate MongoDB databases via `mongoose.createConnection`, each model bound to its connection. Cross-DB ids are stored as ObjectIds; ownership checks replace populate.
4. **Auth design:** bcrypt hashing, JWT in an `httpOnly` cookie (not localStorage → XSS cannot steal it), plus a server-side session record so logout truly revokes access. The `protect` middleware is the single authentication wall for every private API; `ProtectedRoute` mirrors it on the client.
5. **Security/ownership:** Every private query includes `ownerId: req.user._id`; validation with express-validator; central error handler; secrets in `.env`; CORS locked to the client origin with credentials.
6. **Dashboard aggregation:** Profit and monthly totals are computed with MongoDB aggregation pipelines (`$match` + `$group`), not by loading all records into Node.
7. **Farmer-first UX:** Phone-number login (no email dependency), Hindi + English labels, big buttons, minimal typing, works on a phone browser.
8. **What I would add next:** OTP login, live mandi price feed sync, image upload for listings, buyer enquiries/chat, PWA offline support, role-based admin panel for price entry, tests (Jest/Supertest), Docker + CI/CD deployment.

---

## 10. Notes

- No real secrets are committed; copy `.env.example` files and fill your own values.
- `node_modules/`, `dist/` and `.env` are git-ignored.
- Built as a full-stack engineering project — no AI model or AI feature is used anywhere.
