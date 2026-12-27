# Aevon · Mini Social Post App

A social feed inspired by the TaskPlanet Social page: sign up, post text and/or images, like, comment and earn daily points.

Built for the 3W Full Stack Internship Assignment (Task 1).

**Stack:** React (Vite) · Material UI + plain CSS (no Tailwind) · Node.js · Express · MongoDB

## Features

**Required**
- Email and password signup/login (bcrypt hashes, JWT sessions)
- Posts with text, an image, or both (either one is enough)
- Public feed showing username, content, like count and comment count
- Likes and comments that update the UI instantly and store usernames
- Exactly two MongoDB collections: `users` and `posts`

**Extras**
- Cursor (keyset) pagination with infinite scroll on every feed tab
- Tabs for All, Most Liked, Most Commented, Following and My Posts, plus search
- Daily reward points and a creator leaderboard, computed from real activity
- Follow users, profile pages, shareable post links, delete your own posts
- Dark and light themes; mobile bottom navigation and desktop three-column layout
- Photo resizing in the browser, drag, drop or paste to upload, double-tap to like

## Project structure

```
backend/    Express API (config, models, middleware, controllers, routes, utils)
frontend/   React app (api, context, hooks, components, pages)
```

## Run locally

Requires Node.js 20 or newer.

```bash
# Terminal 1: API with a temporary in-memory MongoDB and demo data
cd backend
npm install
npm run dev:memory

# Terminal 2: web app on http://localhost:5173
cd frontend
npm install
npm run dev
```

Demo login in this mode: `demo@aevon.app` / `demo1234`.

To use a real database, copy `backend/.env.example` to `backend/.env`, set the values and run `npm run dev`. `npm run seed` adds demo content to an empty database.

Run the API tests with `cd backend && npm test`.

## API

All routes are under `/api`. Everything except health, signup, login and post images needs `Authorization: Bearer <token>`.

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/health` | Health check |
| POST | `/auth/signup`, `/auth/login` | Create an account or log in |
| GET | `/auth/me` | Current user |
| GET | `/posts?limit&cursor&sort&q&author&following` | Paginated feed |
| POST | `/posts` | Create a post (`multipart/form-data`: `text`, `image`) |
| GET, DELETE | `/posts/:id` | Read a post, or delete your own |
| GET | `/posts/:id/image` | Post image |
| PUT, DELETE | `/posts/:id/like` | Like or unlike |
| GET | `/posts/:id/likes` | Who liked |
| GET, POST | `/posts/:id/comments` | Read or add comments |
| GET | `/users/me/rewards`, `/users/leaderboard`, `/users/:id` | Points, ranking, profile |
| PUT, DELETE | `/users/:id/follow` | Follow or unfollow |

## Design notes

- **Images** are stored inside the post document (maximum 3 MB, usually about 200 KB after resizing), because Render's free disk is not persistent. Feed queries never load the bytes. For a larger product, move them to object storage.
- **Likes** use conditional atomic updates, so repeated or simultaneous requests cannot double-count.
- **Pagination** uses a cursor instead of `skip`, so deep pages stay fast and new posts do not cause duplicates.

## Deployment

1. **MongoDB Atlas:** create a free cluster and a database user, allow access from `0.0.0.0/0`, and copy the connection string (add `/aevon` as the database name).
2. **Render (API):** New → Blueprint → select this repository. Set `MONGODB_URI`, and set `CLIENT_ORIGIN` to the Vercel URL from step 3.
3. **Vercel (web):** import the repository, set the root directory to `frontend`, and add `VITE_API_URL` with the Render URL (no trailing slash).
4. Check `https://<render-url>/api/health`, then sign up on the Vercel URL.

Render's free tier sleeps when idle, so the first request can take up to a minute.
