# Rafi Satria Pradana | Developer Portfolio

Personal portfolio website of Rafi Satria Pradana, an Informatics graduate working on backend development and cybersecurity.

**Live site:** [vinviri.github.io/portofolio-rafi](https://vinviri.github.io/portofolio-rafi/)

## What's on the site

- **About** and **Experience**: background, IT Engineer internship at BSSN, and the Asah by Dicoding program
- **Tech Stack**: skills grouped by area (security, backend, frontend, AI and data, tools, game development)
- **Projects**: featured projects (ThreatLens with a live demo, PhishGuard, the monolith vs microservices thesis, A* pathfinding in Godot) and smaller project cards
- **Credentials**: certifications, with a Verify link where one is available
- **Contact**: email, LinkedIn, and GitHub
- **Resume**: downloadable CV in English and Indonesian
- **Side B**: a small pill in the navbar that opens a panel with the latest videos from the Rafi Satria YouTube channel

## Tech stack

- [React 19](https://react.dev/) with [Vite](https://vite.dev/)
- [Tailwind CSS 4](https://tailwindcss.com/)
- [Lucide](https://lucide.dev/) icons
- Deployed to GitHub Pages with GitHub Actions ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml))

## Run locally

Requires Node.js 20 or newer (the deploy workflow uses Node 20).

```bash
npm install
npm run dev
```

Open the URL printed by Vite (the site is served under `/portofolio-rafi/` because of the `base` setting in `vite.config.js`).

Other scripts:

```bash
npm run build     # production build into dist/
npm run preview   # serve the production build locally
npm run lint      # run Oxlint
npm test          # run the unit tests (Node's built-in test runner)
npm run youtube:pull  # copy the Side B data from the youtube-data branch
```

## Editing content

All page content lives in data arrays at the top of [`src/App.jsx`](src/App.jsx): `EXPERIENCE`, `TECH`, `FEATURED_PROJECTS`, `PROJECTS`, `CREDENTIALS`, and `CONTACT`. Images, CV files, and the link preview image (`og-image.png`) are in [`public/`](public/).

## Deployment

Every push to `main` triggers the GitHub Actions workflow, which builds the site and publishes `dist/` to GitHub Pages.

## Side B data

The Side B panel shows the channel name, subscriber count and three newest long-form videos.

- [`.github/workflows/youtube-data.yml`](.github/workflows/youtube-data.yml) runs [`scripts/fetch-youtube.mjs`](scripts/fetch-youtube.mjs) once a day (07:00 WIB, or by hand from the Actions tab), stores the result as `youtube.json` on the `youtube-data` branch, and redeploys the site.
- It needs the repository secret `YOUTUBE_API_KEY`: a Google Cloud API key restricted to the YouTube Data API v3. The key is only used inside GitHub Actions.
- Each deploy copies that file into `src/data/youtube.json` (git-ignored) before building. Without it, the site still builds and the Side B pill is simply hidden. Run `npm run youtube:pull` to get the same file for local development.
