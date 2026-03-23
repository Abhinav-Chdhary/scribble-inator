# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Scribble-inator is a fullscreen drawing app — a black canvas where users draw with mouse or touch. Built with Next.js 16, React 19, Tailwind v4, and daisyUI.

## Commands

- **Dev server:** `npm run dev` (http://localhost:3000)
- **Build:** `npm run build`
- **Lint:** `npm run lint`

## Architecture

- **Next.js App Router** with `src/app/` structure
- Single client component (`page.tsx`) handles all drawing logic via HTML Canvas API
- `layout.tsx` sets daisyUI dark theme via `data-theme="dark"` on `<html>`
- Canvas is fullscreen, resizes with window, preserves drawing content on resize

## Key Technical Details

- **Next.js 16** has breaking changes from earlier versions. Read `node_modules/next/dist/docs/` before using unfamiliar APIs.
- **Tailwind v4** uses the new PostCSS engine — no `tailwind.config.js`. Theme is configured inline in `globals.css` via `@theme inline {}`.
- **daisyUI** is imported as a Tailwind plugin via `@plugin "daisyui"` in `globals.css`.
- **Path alias:** `@/*` maps to `./src/*`.
- **ESLint 9** flat config extending `next/core-web-vitals` and `next/typescript`.
