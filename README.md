# WebDev A5 Server

This is the standalone Express server for Web Development Assignment 5. It is intentionally a sibling of the Next.js `webdev-client` project, not a folder inside it.

## Run locally

1. Run `npm install`.
2. Copy `.env.example` to `.env` if you need a port other than 4000.
3. Run `npm run dev`.

The server exposes Lab 5 endpoints such as `/lab5/welcome` and Kambaz endpoints including `/api/courses` and `/api/courses/:courseId/modules`.

For the client, set `NEXT_PUBLIC_HTTP_SERVER=http://localhost:4000` in its `.env.local` file.

## Render deployment

The included `render.yaml` deploys the `a5` branch as a Node web service. After Render gives you a public service URL, set the client's `NEXT_PUBLIC_HTTP_SERVER` environment variable to that URL before deploying the client to Vercel.
