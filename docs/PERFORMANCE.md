# Performance Notes

- Vite keeps local development fast.
- API requests are scoped to the current page.
- Charts render only where analytics are needed.
- Dashboard data loads with parallel API requests.

Future improvements:

- Code-split dashboard feature pages.
- Add server-side pagination for large task lists.
- Cache analytics summaries for high-traffic workspaces.
