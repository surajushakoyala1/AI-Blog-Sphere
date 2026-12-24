# BlogSphere AI

A full-stack, AI-powered blog management system built with **React + Vite + Tailwind CSS**, **Node.js + Express.js**, **MongoDB Atlas + Mongoose**, **JWT (`httpOnly` cookies) + bcrypt**, **Google Gemini API (`@google/genai`)**, **ImageKit**, and **`@uiw/react-md-editor`**.

## Live Demo
- **App:** https://server-gamma-six-84.vercel.app/
- **System Status:** https://server-gamma-six-84.vercel.app/status

## Roles & Permissions (3-Tier RBAC)
| Role | Capabilities |
|---|---|
| **Reader** | Browse/search published posts, like posts, use AI post summaries, post/edit/delete own comments, manage own profile |
| **Author** | Everything a Reader can do + create, edit, publish/draft, and delete own posts, upload images, use Gemini AI writing/SEO/tag tools, moderate comments on own posts |
| **Admin** | Full access + manage all users (change roles, suspend/reactivate, delete), moderate/delete any post or comment, view platform-wide analytics |

> **Security:** Public registration (`/api/auth/register`) only allows `reader` or `author`. Admin accounts must be granted by an existing Admin or created via the `seed:admin` script using environment variables.

## Features Implemented (All 13 Phases)
1. **Foundation & Health Check** — Modular ESM structure, Helmet, CORS with credentials, rate limiting, centralized error handling, live `/api/health` reporting API, DB, Gemini, and ImageKit status.
2. **Authentication & RBAC** — Register, login, logout, session restore (`/api/auth/me`), profile update, password change; JWT stored strictly in `httpOnly` cookies.
3. **MongoDB Models** — `User`, `Post` (auto reading time, excerpt, unique slugs, text index, likes, views, SEO metadata), `Comment`.
4. **Blog Post CRUD API** — Search, category/tag filtering, sorting, pagination, draft visibility rules, owner/admin authorization, likes.
5. **Frontend Auth & Protected Routes** — Login/Register pages, `AuthContext`, `ProtectedRoute` with role gating.
6. **Public Blog Feed** — Responsive card grid, search bar, category/sort dropdowns, clickable tag chips, pagination.
7. **Markdown Editor** — `@uiw/react-md-editor` with live preview synced to light/dark mode.
8. **ImageKit Media Uploads** — Server-signed auth endpoint (`GET /api/upload/auth`), direct browser uploads with progress bar, URL fallback when keys aren't configured yet, automatic cleanup on delete/replace.
9. **Gemini AI Assistant** — Built on `@google/genai` (`interactions.create`, default model `gemini-helium`): title generator, full Markdown draft writer, tag suggester, SEO analyzer (meta title, description, excerpt, keywords, tips), and reader-facing AI summary.
10. **Authenticated Comments** — Create, edit own, delete (owner / post author / admin) with confirmation modal.
11. **Author Dashboard & Profile** — Post stats (total, published, drafts, views, likes, comments), quick status toggle, profile & avatar editing, password change.
12. **Admin Console** — Platform stats, user role & status management, full post & comment moderation.
13. **Hardening & Polish** — Light/dark mode toggle (`localStorage` + OS preference), responsive mobile drawer, `requireDB` 503 fail-fast guard, AI rate limiter, input validation, loading/empty/error states, 404 fallback.

## Environment Setup

### 1. Backend (`server/.env`)
Copy `server/.env.example` to `server/.env` and fill in:
```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/blogsphere?retryWrites=true&w=majority
JWT_SECRET=<64-byte hex string>
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=<from https://aistudio.google.com/app/apikey>
GEMINI_MODEL=gemini-helium
IMAGEKIT_PUBLIC_KEY=<from https://imagekit.io/dashboard/developer/api-keys>
IMAGEKIT_PRIVATE_KEY=<from ImageKit dashboard>
IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/<your_id>
```

Generate a strong `JWT_SECRET`:
```powershell
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 2. Frontend (`client/.env`)
Default `VITE_API_URL=/api` routes through Vite's dev proxy to `http://localhost:5000`.

### 3. Optional: Create an Admin Account
Set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `server/.env`, then run:
```powershell
cd server
npm run seed:admin
```

## Run Locally
```powershell
# Terminal 1 — Backend
cd server
npm install
npm run dev

# Terminal 2 — Frontend
cd client
npm install
npm run dev
```

Open `http://localhost:5173`. Visit `http://localhost:5173/status` to verify live backend, MongoDB, Gemini, and ImageKit status.

## Main API Endpoints
- `GET /api/health` — Server, DB, Gemini, ImageKit status
- `POST /api/auth/register` | `login` | `logout` | `GET /me` | `PUT /profile` | `PUT /password`
- `GET /api/posts` | `GET /api/posts/meta` | `GET /api/posts/mine` | `GET /api/posts/id/:id` | `GET /api/posts/:slug`
- `POST /api/posts` | `PUT /api/posts/:id` | `DELETE /api/posts/:id` | `POST /api/posts/:id/like`
- `GET /api/posts/:postId/comments` | `POST /api/posts/:postId/comments` | `PUT /api/comments/:id` | `DELETE /api/comments/:id`
- `GET /api/ai/status` | `POST /api/ai/generate-title` | `generate-content` | `summarize` | `seo-analyze` | `suggest-tags`
- `GET /api/upload/status` | `GET /api/upload/auth` | `DELETE /api/upload/:fileId`
- `GET /api/admin/stats` | `users` | `PATCH users/:id/role` | `PATCH users/:id/status` | `DELETE users/:id` | `GET posts` | `GET comments`
