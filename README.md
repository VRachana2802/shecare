# 🌸 SheCare — Full-Stack SaaS Platform

> **Protecting Her. Empowering Her.**

A production-ready, full-stack women's safety, wellness, and emergency support platform built with Next.js 15, TypeScript, Prisma, PostgreSQL, and real-time features.

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 15 (App Router), React 18, TypeScript |
| **Styling** | Tailwind CSS, Framer Motion |
| **Backend** | Next.js API Routes + Server Actions |
| **Database** | PostgreSQL via Prisma ORM |
| **Auth** | NextAuth.js v5 (Google, Apple, Email, OTP) |
| **Realtime** | Pusher (SOS alerts, live tracking, notifications) |
| **Payments** | Stripe + Razorpay |
| **Email** | Nodemailer (SMTP) |
| **SMS** | Twilio |
| **State** | Zustand |

---

## 📁 Project Structure

```
shecare/
├── app/
│   ├── page.tsx                    # Landing page
│   ├── layout.tsx                  # Root layout
│   ├── globals.css                 # Global styles + design tokens
│   ├── auth/
│   │   ├── login/page.tsx          # Login page (social + credentials)
│   │   ├── register/page.tsx       # Registration page
│   │   └── forgot-password/page.tsx
│   ├── dashboard/
│   │   ├── layout.tsx              # Protected layout with sidebar
│   │   ├── page.tsx                # Dashboard overview
│   │   ├── sos/page.tsx            # Emergency SOS center
│   │   ├── tracking/page.tsx       # Live trip tracking
│   │   ├── rides/page.tsx          # Women-only safe rides
│   │   ├── store/page.tsx          # Hygiene care store
│   │   ├── store/cart/page.tsx     # Cart & checkout
│   │   ├── period/page.tsx         # Period wellness tracker
│   │   ├── community/page.tsx      # Sisterhood forum
│   │   ├── profile/page.tsx        # User profile & contacts
│   │   └── admin/page.tsx          # Admin panel (role-gated)
│   └── api/
│       ├── auth/register/route.ts  # User registration
│       ├── sos/create/route.ts     # SOS alert creation + notify
│       ├── location/update/route.ts # Location tracking + trips
│       ├── rides/book/route.ts     # Ride booking system
│       ├── products/route.ts       # Product catalog
│       ├── orders/create/route.ts  # Order management
│       ├── payment/checkout/route.ts # Stripe + Razorpay
│       ├── incidents/report/route.ts # Incident reporting
│       ├── notifications/route.ts  # Push notifications
│       ├── period/route.ts         # Period tracking
│       ├── forum/route.ts          # Community posts
│       ├── user/profile/route.ts   # Profile management
│       └── admin/route.ts          # Admin operations
├── components/
│   ├── dashboard/
│   │   ├── DashboardSidebar.tsx    # Collapsible sidebar
│   │   ├── DashboardTopbar.tsx     # Top bar with notifications
│   │   ├── SosButton.tsx           # Animated SOS panic button
│   │   ├── AdminDashboard.tsx      # Full admin panel component
│   │   └── widgets.tsx             # All dashboard widgets
│   ├── shared/
│   │   ├── Providers.tsx           # NextAuth SessionProvider
│   │   ├── RealtimeProvider.tsx    # Pusher subscriptions
│   │   ├── Navbar.tsx              # Landing page navbar
│   │   ├── HeroSection.tsx         # Landing hero
│   │   ├── FeaturesSection.tsx     # Features grid
│   │   ├── StatsSection.tsx        # Animated stats
│   │   ├── TestimonialsSection.tsx # Testimonial carousel
│   │   ├── AppDownloadSection.tsx  # App store buttons
│   │   └── FooterSection.tsx       # Footer
│   └── ui/
│       └── Toaster.tsx             # Toast notifications
├── lib/
│   ├── auth.ts                     # NextAuth config (all providers)
│   ├── prisma.ts                   # Prisma singleton
│   ├── pusher.ts                   # Pusher server + client
│   ├── email.ts                    # Email templates (Nodemailer)
│   ├── store.ts                    # Zustand stores (cart, SOS, notifs)
│   └── utils.ts                    # Helper functions
├── prisma/
│   ├── schema.prisma               # Full database schema (17 models)
│   └── seed.ts                     # Demo data seeder
├── types/
│   └── index.ts                    # TypeScript type definitions
├── middleware.ts                   # Route protection + role guards
├── .env.example                    # All required environment variables
├── next.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

---

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/yourname/shecare.git
cd shecare
npm install
```

### 2. Environment Setup

```bash
cp .env.example .env.local
# Fill in all values in .env.local
```

**Required variables for basic startup:**
- `DATABASE_URL` — PostgreSQL connection string
- `NEXTAUTH_SECRET` — Random secret (run: `openssl rand -base64 32`)
- `NEXTAUTH_URL` — `http://localhost:3000`
- `GOOGLE_CLIENT_ID` + `GOOGLE_CLIENT_SECRET` — From Google Cloud Console

### 3. Database Setup

```bash
# Push schema to database
npm run db:push

# Or use migrations (recommended for production)
npm run db:migrate

# Seed demo data
npm run db:seed
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🔑 Demo Credentials (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@shecare.in` | `Admin@123!` |
| User | `priya@example.com` | `User@123!` |
| Driver | `kavitha@example.com` | `Driver@123!` |

---

## 🗄️ Database Models

| Model | Description |
|-------|-------------|
| `User` | Core auth entity with roles (USER, ADMIN, DRIVER, VOLUNTEER) |
| `Profile` | Extended user info — bio, medical notes, safety score |
| `EmergencyContact` | Up to 5 trusted contacts per user |
| `SosAlert` | SOS incidents with GPS coordinates and status |
| `Trip` | Live journey tracking with share token |
| `LocationUpdate` | Realtime location history |
| `Driver` | Verified female driver profiles |
| `Ride` | Ride bookings with OTP and tracking |
| `Product` | Hygiene care product catalog |
| `Order` + `OrderItem` | Order management |
| `Payment` | Stripe/Razorpay payment records |
| `PeriodLog` | Cycle tracking with symptoms/mood |
| `Incident` | Anonymous harassment reporting |
| `Notification` | In-app notification system |
| `ForumPost` + `ForumComment` | Community forum |
| `Report` | Content moderation reports |
| `SafeZone` | Verified safe zones on map |

---

## 🌐 API Reference

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/register` | POST | User registration |
| `/api/sos/create` | POST | Trigger SOS alert |
| `/api/sos/create` | PATCH | Resolve SOS alert |
| `/api/location/update` | POST | Update live location |
| `/api/location/update` | PUT | Start new trip |
| `/api/location/update` | PATCH | Complete trip (safe arrival) |
| `/api/rides/book` | POST | Book a ride |
| `/api/rides/book` | GET | Get ride history |
| `/api/products` | GET | List products (filter/search) |
| `/api/products` | POST | Create product (admin) |
| `/api/orders/create` | POST | Create order |
| `/api/orders/create` | GET | Get user orders |
| `/api/payment/checkout` | POST | Create Stripe/Razorpay session |
| `/api/payment/checkout` | PUT | Stripe webhook |
| `/api/incidents/report` | POST | Report incident |
| `/api/incidents/report` | GET | Get incidents |
| `/api/period` | GET | Get period data + insights |
| `/api/period` | POST | Log period |
| `/api/forum` | GET | List forum posts |
| `/api/forum` | POST | Create post |
| `/api/forum` | PUT | Add comment |
| `/api/notifications` | GET | Get notifications |
| `/api/notifications` | PATCH | Mark as read |
| `/api/user/profile` | GET | Get full profile |
| `/api/user/profile` | PATCH | Update profile |
| `/api/user/profile` | POST | Manage contacts |
| `/api/admin` | GET | Admin stats/data |
| `/api/admin` | PATCH | Admin actions (ban, verify, etc.) |

---

## 🔒 Security Features

- ✅ Password hashing with bcrypt (12 rounds)
- ✅ JWT sessions via NextAuth
- ✅ Role-based access control (USER / ADMIN / DRIVER / VOLUNTEER)
- ✅ Route protection via Next.js middleware
- ✅ Zod input validation on all API routes
- ✅ Prisma parameterized queries (SQL injection prevention)
- ✅ Admin-only API endpoint protection
- ✅ CSRF protection via NextAuth
- ✅ User ban/suspend system

---

## 📦 Deployment

### Frontend + Backend → Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

Add all `.env.local` variables in Vercel dashboard → Settings → Environment Variables.

### Database → Neon (Recommended)

1. Create account at [neon.tech](https://neon.tech)
2. Create new project → Copy connection string
3. Set `DATABASE_URL` in Vercel env vars
4. Run `npx prisma migrate deploy` after deployment

### Alternative: Railway / Supabase

Both support PostgreSQL with connection pooling. Use the provided connection string as `DATABASE_URL`.

### Realtime → Pusher

1. Create account at [pusher.com](https://pusher.com)
2. Create new Channels app
3. Copy App ID, Key, Secret, Cluster
4. Set all 5 Pusher env vars

### Payments

**Razorpay (India):**
1. Create account at [razorpay.com](https://razorpay.com)
2. Dashboard → Settings → API Keys
3. Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`

**Stripe (International):**
1. Create account at [stripe.com](https://stripe.com)
2. Developers → API Keys
3. Set `STRIPE_SECRET_KEY` and `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
4. For webhooks: `stripe listen --forward-to localhost:3000/api/payment/checkout`

---

## ✨ Features Implemented

### 🆘 Emergency SOS
- [x] One-tap SOS button with GPS location capture
- [x] Realtime Pusher alert broadcast
- [x] Email notifications to emergency contacts
- [x] Admin dashboard alert
- [x] Alert history and resolution
- [x] Animated panic button with pulse effect

### 👩‍💼 Authentication
- [x] Email + password with bcrypt
- [x] Google OAuth
- [x] Apple OAuth
- [x] Role-based access (User/Admin/Driver/Volunteer)
- [x] Protected routes via middleware
- [x] JWT sessions

### 🚗 Safe Rides
- [x] Ride booking with pickup/drop
- [x] Nearest verified female driver matching
- [x] Safety OTP generation
- [x] Fare estimation (₹12/km)
- [x] Ride history

### 🛍️ Hygiene Store
- [x] Product catalog with categories/search
- [x] Add to cart with Zustand persistence
- [x] Checkout flow
- [x] Stripe + Razorpay integration
- [x] Order management

### 🌸 Period Tracker
- [x] Cycle logging (start/end, flow, symptoms, mood)
- [x] Calendar view with color coding
- [x] Phase detection (menstrual/follicular/ovulation/luteal)
- [x] Next period prediction
- [x] Ovulation tracking

### 👭 Community Forum
- [x] Create posts with categories
- [x] Anonymous posting option
- [x] Comment system
- [x] Pinned posts
- [x] Moderation support

### 🛡️ Admin Panel
- [x] Platform statistics dashboard
- [x] User management (ban/unban)
- [x] Incident review system
- [x] Order status management
- [x] Driver verification

### 📊 Dashboard
- [x] Safety score ring animation
- [x] SOS status widget
- [x] Period insights widget
- [x] Wellness progress bars
- [x] Emergency contacts list
- [x] Ride + Order history
- [x] Real-time notifications
- [x] Quick action grid

---

## 🎨 Design System

- **Primary Font:** Cormorant Garamond (headings — luxury serif)
- **Secondary Font:** Syne (labels, buttons — modern geometric)
- **Body Font:** DM Sans (body text — clean humanist)
- **Primary Color:** Royal Purple `#7c3aed`
- **Accent Color:** Soft Pink `#f472b6`
- **Background:** Deep Navy `#0a0a1a`
- **Effect:** Glassmorphism + soft gradients + backdrop blur

---

## 📱 PWA Support

SheCare is installable as a Progressive Web App:
- `public/manifest.json` configured
- Offline-ready structure
- App shortcuts for SOS and Ride booking
- Theme color matches brand

---

## 🤝 Contributing

This is a startup-grade codebase. To extend it:

1. Fork the repo
2. Create a feature branch: `git checkout -b feature/ai-chatbot`
3. Add OpenAI integration in `/api/chat/route.ts`
4. Submit a PR

---

## 📄 License

MIT — Free to use, modify, and deploy.

---

*Built with 💜 for every woman who deserves to feel safe.*
