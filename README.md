# BlogSphere – Social Blogging Platform (MERN)

Users write posts, follow authors and interact through nested comments and likes, with live notifications.

## Features
- Registration / login (JWT + bcrypt), author profiles (bio, followers, following)
- Post CRUD with **draft / published** states and **tags**
- Follow system and **personalised feed**
- **Nested comments** and likes
- **Text-index search** on title and content (MongoDB `$text`)
- **Live notifications** for likes / comments / replies / follows (socket.io)
- Roles: **Reader**, **Author**, **Admin** (admin panel: stats, change roles, delete users)
- Collections: `User, Post, Comment, Follow, Notification`

## Folder structure
```
blogsphere/
├── server/   Express + Mongoose API  (vercel.json included)
└── client/   React (Vite) app        (vercel.json included)
```

## Run locally
```bash
# 1) backend
cd server
cp .env.example .env      # fill MONGO_URI and JWT_SECRET
npm install
npm run dev               # http://localhost:5000  (socket.io enabled)

# 2) frontend (new terminal)
cd client
cp .env.example .env      # VITE_API_URL=http://localhost:5000
npm install
npm run dev               # http://localhost:5173
```
Register with the email you set as `ADMIN_EMAIL` to get the **Admin** role.
Reader / Author is chosen on the signup form.

## Deploy on Vercel (two projects, same GitHub repo)

### 0. MongoDB Atlas
Create a free cluster, a DB user, and under *Network Access* allow `0.0.0.0/0`. Copy the connection string.

### 1. Deploy the backend (`server`)
Vercel → **Add New Project** → import repo → **Root Directory: `server`** → Framework: *Other*.
Environment variables:

| Name | Value |
|------|-------|
| `MONGO_URI` | your Atlas connection string |
| `JWT_SECRET` | long random string |
| `CLIENT_URL` | your frontend URL (add after step 2, e.g. `https://blogsphere.vercel.app`) |
| `ADMIN_EMAIL` | email that should become admin |

Deploy, then open the URL – you should see `{"status":"ok"}`.

### 2. Deploy the frontend (`client`)
New Project → same repo → **Root Directory: `client`** → Framework: *Vite*.
Environment variables:

| Name | Value |
|------|-------|
| `VITE_API_URL` | backend URL from step 1 (no trailing slash) |
| `VITE_ENABLE_SOCKET` | `false` |

Deploy. Then go back to the backend project, set `CLIENT_URL` to the frontend URL and **redeploy** the backend (CORS).

### ⚠️ About live notifications on Vercel
Vercel runs serverless functions, which **cannot keep WebSocket connections open**, so socket.io cannot run there.
- On Vercel (`VITE_ENABLE_SOCKET=false`) the app automatically falls back to **polling every 30 s** – notifications still work, just not instantly.
- For true real-time, host the backend (`server/index.js`, `npm start`) on **Render / Railway / Fly.io**, keep the frontend on Vercel, and set `VITE_API_URL` to that backend and `VITE_ENABLE_SOCKET=true`.

## API overview
| Method | Route | Access |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | public |
| GET | `/api/auth/me` | logged in |
| GET | `/api/posts?q=&tag=&page=` | public (published only) |
| GET | `/api/posts/feed` | logged in (followed authors) |
| GET | `/api/posts/mine` | logged in |
| POST/PUT/DELETE | `/api/posts`, `/api/posts/:id` | author (own) / admin |
| POST | `/api/posts/:id/like` | logged in |
| GET/POST | `/api/posts/:id/comments` | public / logged in |
| DELETE | `/api/comments/:id` | comment owner, post author, admin |
| POST | `/api/follow/:userId` | logged in (toggle) |
| GET | `/api/users/:id`, PUT `/api/users/me` | public / self |
| GET/PUT | `/api/notifications`, `/read-all`, `/:id/read` | logged in |
| GET/PUT/DELETE | `/api/admin/...` | admin |

## Notes
- `bcryptjs` is used instead of native `bcrypt` (same API, no native build step → more reliable on Vercel).
- Never commit `.env` files.
