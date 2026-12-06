# Gautam AI — Version 1

A personal AI chat website using a Vercel serverless API and the Gemini Developer API.

## Features
- Responsive chat interface
- Hindi and English replies
- Dark / light theme
- New chat and browser-local chat history
- API key kept on the server (never put it in frontend files)

## Project structure
```text
gautam-ai/
├── api/
│   └── chat.js
├── index.html
├── style.css
├── app.js
├── vercel.json
└── README.md
```

## Setup
1. Create a private or public GitHub repository named `gautam-ai`.
2. Upload all files and keep the `api` folder structure.
3. Create a project at Vercel and import the GitHub repository.
4. In Google AI Studio, create a Gemini API key.
5. In Vercel: Project → Settings → Environment Variables:
   - Name: `GEMINI_API_KEY`
   - Value: your API key
   - Environment: Production, Preview, Development
6. Save, then redeploy the project.
7. Open the deployed Vercel URL and send a test message.

## Important
- Never commit the API key to GitHub or paste it into `app.js` / `index.html`.
- Gemini free-tier limits and model availability can change. If the selected model is unavailable to your account, change `MODEL` in `api/chat.js` to a model currently enabled in your Google AI Studio account.
- Free-tier requests may be subject to provider limits and data-use terms. Do not submit passwords, private documents, or sensitive personal information.
- This starter has no user login or server-side database. Chat history stays in the browser's Local Storage on that device.
- Add authentication, per-user rate limits, abuse protection and a database before sharing widely.
- Vercel Hobby is intended for personal, non-commercial use and is subject to platform limits.
