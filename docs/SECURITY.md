# Security Notes

- Passwords are hashed before storage.
- JWTs are required for private workspace routes.
- Environment secrets are ignored by Git.
- AI keys are used only by the backend.
- CORS is scoped through `CLIENT_URL`.

Before production use, add refresh tokens, rate limiting, audit logs, and stricter role permissions.
