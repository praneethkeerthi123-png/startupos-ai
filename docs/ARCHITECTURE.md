# Architecture

StartupOS AI is split into a Vite React client and an Express API server.

- The client owns routing, authentication state, dashboard UI, forms, and charts.
- The server owns authentication, persistence, AI orchestration, analytics, and workspace data.
- MongoDB is used in production, while local development can fall back to a JSON datastore.
- JWT tokens protect workspace routes and are attached by the API client.

The separation keeps the frontend deployable to Netlify and the backend deployable to Render.
