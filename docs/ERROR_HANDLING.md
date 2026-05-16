# Error Handling

The backend centralizes errors through middleware and returns readable JSON messages.

The frontend shows toast notifications for:

- Failed login or signup.
- Failed task creation or update.
- AI generation errors.
- Analytics or dashboard load failures.

Forms also show loading states so users know when requests are in progress.
