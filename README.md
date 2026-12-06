# FrogStudio AI

A mobile-first installable PWA for planning animated scenes and sending images/prompts to public Gradio / Hugging Face Spaces. Designed for the “Лягушонок Марк” project.

## MVP
- Scene list for the story continuation after the mirror scene.
- Editable director prompt per scene.
- Upload a start frame from Android.
- Connect to public Gradio Spaces with `@gradio/client`.
- Inspect a Space API with `view_api()`.
- Configure endpoint and JSON argument array using `$IMAGE` and `$PROMPT` placeholders.
- Preview returned MP4/WebM URLs.
- Save prompts and settings in local browser storage.
- Installable PWA.

## Important limits
This app does not provide GPU compute. It calls public Spaces only. Free Spaces can sleep, queue, rate-limit, change APIs, or become unavailable. Wan Spaces expose different endpoint names and parameter orders; use the Space's **Use via API** documentation. The app does not buy credits or make paid requests. No OpenAI API key is embedded. Never put private tokens in a public deployment.

## Run
Requires Node.js 18+.

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Deploy free
Use Cloudflare Pages (build: `npm run build`, output: `dist`) or GitHub Pages. For GitHub Pages set Vite `base` to `/FrogStudio/` and add a deployment workflow.

## Configure a Wan Space
1. Open a public Gradio Space.
2. Click **Use via API**.
3. Copy the endpoint and exact argument order.
4. In FrogStudio Settings enter `owner/name`, endpoint, and a JSON array matching the API.
5. Use `"$IMAGE"` and `"$PROMPT"` placeholders.

The Space's own API docs are authoritative; example payloads are not universal.

## License
MIT
