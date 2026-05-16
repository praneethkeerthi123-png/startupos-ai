# Render Deployment

Recommended settings:

- Root directory: `server`
- Build command: `npm install && npm run build`
- Start command: `npm start`
- Health check path: `/health`

Required production variables:

- `NODE_ENV=production`
- `MONGODB_URI`
- `JWT_SECRET`
- `CLIENT_URL`

Optional:

- `OPENAI_API_KEY`
- `OPENAI_MODEL`
