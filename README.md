# Akindu Imantha | Portfolio

A React and Vite portfolio with a responsive interface, English and Sinhala content, project and education pages, analytics, and a contact form. GitHub Pages deployment is configured with GitHub Actions.

## Project structure

```text
.
├── api/                         Serverless API endpoints
├── public/
│   ├── documents/               Downloadable documents, including the CV
│   └── images/                  Portfolio images grouped by use
├── scripts/                     Maintenance scripts
├── server/                      Local Express API and storage adapters
├── output/                      Generated local certificate metadata
├── src/
│   ├── app/                     App shell, hash navigation, and page selection
│   ├── data/                    Portfolio content in English and Sinhala
│   ├── features/
│   │   ├── console/             Portfolio sections, search, and section tabs
│   │   ├── footer/              Site footer
│   │   ├── guide/               Guided portfolio walkthrough
│   │   ├── hero/                Hero area and GitHub activity
│   │   ├── intro/               Intro animation and its styles
│   │   ├── scroll/              Scroll hint
│   │   └── skills/              Skill display components
│   ├── pages/                   Full-page views
│   │   ├── analytics/           Analytics dashboard
│   │   ├── grade-admin/         Private grades and certificate editor
│   │   └── grades/              Grades page
│   ├── styles/                  Global application styles
│   └── utils/                   API clients and shared logic
├── .env.example                 Environment variable template
├── index.html                   Vite HTML entry point
├── package.json                 Commands and dependencies
└── vite.config.js               Vite and local API proxy settings
```

The top-level `api/` and `server/` folders belong to the backend. `output/` is runtime data for local certificate uploads. `public/` contains files served as-is by Vite. Root configuration files stay at the repository root so npm, Vite, GitHub Actions, and deployment tools can find them.

## Run locally

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

To use contact emails, analytics, grades, moments, GitHub contribution data, or local certificate uploads, copy `.env.example` to `.env`, fill in the values you need, and start the API server in a second terminal:

```bash
npm run server
```

The Vite development server runs at `http://localhost:5173`; the local API server uses port `5000` by default. The API proxy for local certificate requests is configured in `vite.config.js`.

Keep secrets such as `SMTP_PASS`, `GITHUB_TOKEN`, `ANALYTICS_ADMIN_TOKEN`, and storage credentials in local or hosting environment settings. Do not commit `.env` or put private credentials in variables prefixed with `VITE_`; Vite exposes those values to the browser.

## Where to make changes

- Edit profile text, projects, education, skills, section labels, and translations in `src/data/portfolioData.js`.
- Find the app shell and hash-based page selection in `src/app/App.jsx`.
- Find a feature in its matching `src/features/` folder. Console section content is in `src/features/console/tabs/`.
- Find standalone views in `src/pages/`.
- Edit global styles in `src/styles/global.css`; intro-specific styles are next to the intro component.
- Replace or add public images in the matching `public/images/` subfolder. Downloadable files belong in `public/documents/`.
- Local API routes and Express behavior are in `server/`; deployed serverless routes are in `api/`.

## Build

```bash
npm run build
```

Vite writes the production site to `dist/`. To inspect the production build locally, run `npm run preview` after building.

## Certificate uploads

Open `#grade-admin` and unlock the private editor with `ANALYTICS_ADMIN_TOKEN`. The Certificates panel accepts PDF, JPG, PNG, and WebP files up to 10 MB each, previews them, and publishes up to 30 certificates in the Education section.

For local uploads, run both the Vite development server and `npm run server`. Uploaded files are stored under `public/upload/`, with the certificate list in `output/certificates.json`.

For hosted uploads, configure `VITE_CERTIFICATES_API_URL` and, if needed, `VITE_CERTIFICATE_UPLOAD_API_URL` in the GitHub Actions variables. The current deploy workflow points to the Vercel API. Configure `BLOB_READ_WRITE_TOKEN`, `KV_REST_API_URL`, `KV_REST_API_TOKEN`, and `ANALYTICS_ADMIN_TOKEN` in that API project's environment, then redeploy the site after changing its build-time variables.

## Deploy to GitHub Pages

The workflow in `.github/workflows/deploy.yml` builds and publishes the site when changes are pushed to `main`. In the GitHub repository, set **Settings → Pages → Build and deployment → GitHub Actions**. The workflow installs dependencies, runs the Vite build, and deploys `dist/`.

## Available commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run server` | Start the local Express API |
| `npm run build` | Create the production site in `dist/` |
| `npm run preview` | Serve the production build locally |
