## StartupOS AI

StartupOS AI is a full-stack SaaS web app for startup teams. It combines a premium Apple-inspired workspace, task execution workflows, team analytics, and OpenAI-powered tools for meeting summaries, task extraction, professional email drafting, and founder/product/business assistance.

## Tech Stack

- React + Vite + TypeScript
- Tailwind CSS with shadcn/ui-style primitives
- Framer Motion animations
- Recharts analytics charts
- Node.js + Express API
- MongoDB + Mongoose
- JWT authentication
- OpenAI API integration

## Folder Structure

```txt
startup-os-ai/
  client/
    src/
      components/
        layout/
        ui/
      context/
      lib/
      pages/
      App.tsx
      main.tsx
  server/
    src/
      config/
      controllers/
      middleware/
      models/
      routes/
      services/
      types/
      utils/
      app.ts
      server.ts
  .env.example
  package.json
  README.md
```

## Documentation Map

- [Architecture](docs/ARCHITECTURE.md)
- [API reference](docs/API_REFERENCE.md)
- [Authentication flow](docs/AUTH_FLOW.md)
- [Database models](docs/DATABASE_MODELS.md)
- [AI features](docs/AI_FEATURES.md)
- [Deployment checklist](docs/DEPLOYMENT_CHECKLIST.md)
- [Recruiter walkthrough](docs/RECRUITER_WALKTHROUGH.md)
- [Resume notes](docs/RESUME_NOTES.md)

## Features

- JWT signup, login, protected routes, and persisted sessions
- Main dashboard with startup execution metrics
- Executive operating brief with health score, risks, recommendations, and focus priority
- One-click demo workspace seeding for realistic product exploration
- Global command palette for fast navigation across AI tools and workspace pages
- Team member creation and workspace member management
- Full task CRUD with Kanban statuses: Todo, In Progress, Review, Done
- Advanced task board search plus priority and owner filters
- AI Meeting Summarizer with summary, decisions, action items, and blockers
- AI Task Extractor with structured priority and deadline output
- Save extracted AI tasks to the task board
- AI Email Generator with purpose, tone, audience, subject, and body
- Founder AI Assistant chatbot for startup strategy and operating help
- Team analytics with completion, productivity, priority, and status charts
- MongoDB persistence for production, plus a local persistent datastore for no-setup development
- Responsive light SaaS UI with polished panels, empty states, loading states, and toast notifications

## Screenshots

Add production screenshots here after deploying or running locally:

- Landing page
- Main dashboard
- Kanban task board
- AI meeting summarizer
- Team analytics
- Founder AI Assistant

## Environment Variables

Copy the root example or the app-specific examples:

```bash
cp .env.example server/.env
cp client/.env.example client/.env
```

Server variables:

```env
PORT=8080
NODE_ENV=development
MONGODB_URI=
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
OPENAI_API_KEY=sk-your-openai-api-key
OPENAI_MODEL=gpt-4o-mini
CLIENT_URL=http://localhost:5173
```

Client variables:

```env
VITE_API_URL=http://localhost:8080/api
```

If `OPENAI_API_KEY` is not set, AI routes return demo-mode output so the product can still be explored locally. Add an OpenAI key for live model responses.

If `MONGODB_URI` is not set in local development, the backend automatically stores data in `server/data/startupos-ai.local.json`. Set `MONGODB_URI` to use MongoDB instead. In production, MongoDB is required.

## Local Setup

Install dependencies from the repo root:

```bash
npm install
```

Run both apps:

```bash
npm run dev
```

Local URLs:

- Frontend: `http://localhost:5173`
- Backend health check: `http://localhost:8080/health`

Build everything:

```bash
npm run build
```

Run the compiled backend:

```bash
npm start
```

## API Routes

Base URL: `/api`

- `POST /auth/signup`
- `POST /auth/login`
- `GET /auth/me`
- `GET /tasks`
- `POST /tasks`
- `PATCH /tasks/:id`
- `DELETE /tasks/:id`
- `GET /team-members`
- `POST /team-members`
- `PATCH /team-members/:id`
- `DELETE /team-members/:id`
- `POST /ai/meeting-summary`
- `POST /ai/task-extract`
- `POST /ai/email-generator`
- `POST /ai/chat`
- `GET /ai/history`
- `GET /analytics`
- `GET /workspace/brief`
- `POST /workspace/seed`

## Database Models

- `User`: name, email, password hash, company name, role
- `Task`: owner, title, description, status, priority, due date, assignee, source
- `TeamMember`: owner, name, email, role, department, avatar color
- `AIHistory`: owner, AI type, input, output, model metadata

## Deploy Frontend to Netlify

1. Create a new Netlify site from the Git repository.
2. Set the base directory to `client`.
3. Set the build command to `npm run build`.
4. Set the publish directory to `client/dist`.
5. Add environment variable:

```env
VITE_API_URL=https://your-render-api.onrender.com/api
```

6. Deploy. After deployment, copy the Netlify site URL and set it as `CLIENT_URL` on the backend.

## Deploy Backend to Render

1. Create a new Render Web Service from the Git repository.
2. Set the root directory to `server`.
3. Set the build command to `npm install && npm run build`.
4. Set the start command to `npm start`.
5. Add environment variables:

```env
NODE_ENV=production
PORT=8080
MONGODB_URI=mongodb+srv://USER:PASSWORD@cluster.mongodb.net/startupos-ai
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
OPENAI_API_KEY=sk-your-openai-api-key
OPENAI_MODEL=gpt-4o-mini
CLIENT_URL=https://your-netlify-site.netlify.app
```

6. Deploy and verify `https://your-render-api.onrender.com/health`.

## Production Notes

- Use a long random `JWT_SECRET`.
- Restrict MongoDB network access to trusted hosts where possible.
- Configure Netlify redirects for SPA routing if needed:

```txt
/* /index.html 200
```

- Store API keys only in backend environment variables.
- Consider adding refresh tokens, audit logs, and role-based permissions before using with sensitive production data.
