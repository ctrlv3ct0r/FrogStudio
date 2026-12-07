# FrogStudio AI — v0.3.0

A mobile-first production workspace for the animated story “Лягушонок Марк”.

## What works in this version

- Story scenes with editable action prompts and per-scene negative prompts.
- Scene-specific start frames and generated clips.
- Local asset library for characters, backgrounds, references and video.
- IndexedDB storage for project metadata and media blobs.
- Project export/import as a portable JSON package containing media.
- Wan 2.2 image-to-video adapter using the public Hugging Face Gradio Space.
- Queue/status polling through Gradio jobs.
- Scene sequence view for reviewing and downloading generated clips.
- Responsive layout for desktop and mobile.

## Generation adapter

Default Space: `zerogpu-aoti/wan2-2-fp8da-aoti-faster`, endpoint `/generate_video`.

The current API argument order is taken from the Space's Gradio UI inputs:

1. input image
2. prompt
3. steps
4. negative prompt
5. duration in seconds
6. guidance scale
7. guidance scale 2
8. seed
9. randomize seed

The adapter uses the Gradio queue API and downloads the returned video into IndexedDB. Public Spaces may sleep, queue, rate-limit, change their API, or become unavailable. The app does not provide GPU compute and does not guarantee free inference.

## Persistence and portability

Project records and binary media are stored in the browser's IndexedDB. They remain on the same browser/device until site data is cleared. Use **Export** regularly to create a portable project backup. Import restores the project and its media into the current browser.

## Known limitations

- The assembly view orders and previews clips but does not yet render a single merged MP4.
- The current video adapter is specifically for the Wan Space above. Other models require their own tested adapters and API signatures.
- The actual Hugging Face GPU run still depends on public Space availability and browser/network access.

## Development

Requires Node.js 18+.

```bash
npm install
npm run dev
npm run build
```

GitHub Pages deployment uses the repository workflow and Vite base path `/FrogStudio/`.
