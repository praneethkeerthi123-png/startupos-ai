# OpenAI Setup

Add your OpenAI key only to backend environment variables:

```env
OPENAI_API_KEY=your-key
OPENAI_MODEL=gpt-4o-mini
```

The client never receives the OpenAI key. It calls the Express API, and the server calls OpenAI.

If the key is missing, AI routes return demo-mode responses for local exploration.
