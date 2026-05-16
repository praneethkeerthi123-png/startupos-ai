# Netlify Deployment

Recommended settings:

- Base directory: `client`
- Build command: `npm run build`
- Publish directory: `dist`

Environment variable:

```env
VITE_API_URL=https://your-render-api.onrender.com/api
```

The root `netlify.toml` includes an SPA redirect so dashboard routes work on refresh.
