# Troubleshooting

## Localhost refused to connect

The dev server is not running. Start it with `npm run dev`.

## Failed to fetch

The frontend cannot reach the backend. Check `VITE_API_URL` and confirm `/health` works.

## Login fails

Confirm the backend is running and the password is correct.

## AI returns demo mode

Add `OPENAI_API_KEY` to the backend environment.
