# BlogSphere

Social blogging platform: write posts, follow authors, comment in threads, like, search, and get live notifications.

**Stack:** Express, Mongoose, JWT, bcrypt, dotenv, Socket.IO / React, React Router, Context API, Fetch, socket.io-client (Vite).

## Run it
Needs Node 18+ and a running MongoDB.

```bash
# API
cd server && cp .env.example .env   # set JWT_SECRET, MONGO_URI, ADMIN_EMAIL
npm install && npm run dev          # http://localhost:5000

# Web (new terminal)
cd client && npm install && npm run dev   # http://localhost:5173
```
The Vite dev server proxies `/api` and `/socket.io` to port 5000, so no CORS setup is needed locally.

## Roles
- **Reader**: read, like, comment, follow.
- **Author**: everything a reader can, plus create/edit/delete own posts (draft or published).
- **Admin**: everything, plus delete any post or comment and change user roles. Register with the email set as `ADMIN_EMAIL` to become the first admin.

## API summary
| Area | Endpoints |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Posts | `GET /api/posts?q=&tag=&page=`, `GET /api/posts/feed`, `GET /api/posts/mine`, `GET/PUT/DELETE /api/posts/:id`, `POST /api/posts`, `POST /api/posts/:id/like` |
| Comments | `GET/POST /api/posts/:id/comments` (`parent` for replies), `POST /api/comments/:id/like`, `DELETE /api/comments/:id` |
| Users | `GET /api/users/:username`, `PUT /api/users/me`, `POST /api/users/:id/follow` |
| Notifications | `GET /api/notifications`, `POST /api/notifications/read` |
| Admin | `GET /api/admin/users`, `PATCH /api/admin/users/:id` |

Collections: User, Post, Comment, Follow, Notification. Search uses a MongoDB text index on `Post.title` and `Post.content` (title weighted higher).

Live notifications: each client connects to Socket.IO with its JWT and joins a private room; the server emits `notification` when someone likes or comments on your post (or replies to your comment).
