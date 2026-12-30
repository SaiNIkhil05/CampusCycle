# CampusCycle

**Your Campus. Your Community. Your Cycle.**

CampusCycle is a full-stack student-only resource-sharing and exchange platform where college students can **buy, sell, rent, borrow, lend, and donate** textbooks, electronics, lab equipment, bicycles, hostel essentials, and more within their campus community.

---

## Architecture & Tech Stack

### Frontend (`client/`)
- **React 18** + **Vite** + **Tailwind CSS v4**
- **React Router v7** for client-side routing & protected routes
- **Framer Motion** (respecting `reducedMotion="user"`)
- **Lucide React** icons
- **React Hook Form** + **Zod** validation
- **Socket.IO Client** for live messaging, online presence & typing indicators
- **Recharts** for admin analytics

### Backend (`server/`)
- **Node.js** + **Express.js** REST API
- **MongoDB** + **Mongoose** (11 structured collections: `Users`, `Listings`, `Conversations`, `Messages`, `Requests`, `Exchanges`, `Reviews`, `Wishlists`, `Reports`, `Notifications`, `Categories`)
- **JWT Authentication** + **bcryptjs** password hashing
- **Role-Based Access Control (RBAC)** strictly enforced on `/api/admin/*`
- **Socket.IO** real-time chat server with JWT handshake auth
- **Multer** local image uploads (`/uploads`) with optional **Cloudinary** support when credentials are configured

---

## Quick Start

### 1. Prerequisites
- Node.js 18+
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas URI)

### 2. Environment Variables
Copy `server/.env.example` to `server/.env` and update values as needed:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/campuscycle
JWT_SECRET=replace_with_a_strong_random_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

# Optional: Cloudinary for cloud image storage
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

### 3. Install & Seed
```bash
npm --prefix server install
npm --prefix client install
npm run seed
```

### 4. Run Development Servers
In two separate terminals:
```bash
npm run dev:server   # API + Socket.IO at http://localhost:5000
npm run dev:client   # React frontend at http://localhost:5173
```

---

## Demo Accounts (Seeded Sample Data)
- **Student:** `aarav.mehta@campus.edu` / `Password123!`
- **Admin:** `admin@campuscycle.edu` / `AdminPassword123!`

> Note: New registrations start as `unverified` and never receive automatic verification badges. Institutional email verification requests enter a `pending` queue for admin review in the Admin Console.

---

## Key API Endpoints
- `POST /api/auth/register` • `POST /api/auth/login` • `GET /api/auth/me` • `POST /api/auth/verify-request`
- `GET /api/listings` • `GET /api/listings/:id` • `POST /api/listings` • `PATCH /api/listings/:id` • `DELETE /api/listings/:id`
- `GET /api/listings/meta/stats` • `GET /api/listings/meta/categories`
- `GET /api/wishlist` • `POST /api/wishlist/toggle/:listingId`
- `GET /api/requests` • `POST /api/requests` • `PATCH /api/requests/:id/respond`
- `GET /api/exchanges` • `PATCH /api/exchanges/:id/confirm`
- `GET /api/reviews/my` • `POST /api/reviews` *(requires completed exchange)*
- `GET /api/messages/conversations` • `POST /api/messages/conversations` • `GET/POST /api/messages/:conversationId`
- `POST /api/reports`
- `GET /api/notifications` • `PATCH /api/notifications/read-all`
- `GET /api/admin/overview` • `/users` • `/listings` • `/reports` • `/categories` *(admin JWT required)*
