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
```

## Editing content

All page content lives in data arrays at the top of [`src/App.jsx`](src/App.jsx): `EXPERIENCE`, `TECH`, `FEATURED_PROJECTS`, `PROJECTS`, `CREDENTIALS`, and `CONTACT`. Images, CV files, and the link preview image (`og-image.png`) are in [`public/`](public/).

## Deployment

Every push to `main` triggers the GitHub Actions workflow, which builds the site and publishes `dist/` to GitHub Pages.
