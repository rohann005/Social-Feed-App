# Social Feed (MERN)
Signup/login, text and/or image posts, public feed, likes, comments, cursor pagination.
Stack: React (Vite), plain CSS, Node, Express, MongoDB. Two collections: `users`, `posts`.

## Run locally (Node 18+)
    cd backend && cp .env.example .env   # fill in MONGO_URI and JWT_SECRET
    npm install && npm start
    # second terminal
    cd frontend && cp .env.example .env
    npm install && npm run dev

## Deploy
1. **MongoDB Atlas:** create a free cluster and database user, allow 0.0.0.0/0 under Network Access, copy the URI.
2. **Render:** new Web Service, root `backend`, build `npm install`, start `npm start`. Add MONGO_URI, JWT_SECRET, CLIENT_URL.
3. **Vercel:** import the repo, root `frontend`, add VITE_API_URL (the Render URL, no trailing slash).
4. Set CLIENT_URL on Render to the Vercel URL (no trailing slash) and redeploy.
