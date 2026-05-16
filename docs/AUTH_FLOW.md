# Authentication Flow

1. A user signs up or logs in from the React client.
2. The Express API validates credentials and returns a JWT.
3. The client stores the token in local storage for the current browser session.
4. Protected API requests include `Authorization: Bearer <token>`.
5. Server middleware verifies the token and attaches the authenticated user to the request.

This keeps private tasks, team members, analytics, and AI history scoped to one workspace owner.
