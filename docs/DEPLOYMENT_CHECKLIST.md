# Deployment Checklist

- Create MongoDB Atlas database.
- Deploy backend to Render.
- Add backend environment variables.
- Verify `/health` returns OK.
- Deploy frontend to Netlify.
- Set `VITE_API_URL` to the Render API URL.
- Set backend `CLIENT_URL` to the Netlify URL.
- Test signup, login, task creation, and one AI workflow.
