# FEED//LAB

An interactive, animated explainer of how recommendation feeds can start to look alike through repeated sharing and feedback.

## What's included

- Responsive React + TypeScript + Vite application
- Motion-based transitions and scroll progress
- Three.js particle background (with graceful fallback if WebGL is unavailable)
- GSAP scroll reveals
- D3-powered topic layout
- Interactive feed-convergence simulator, decision experiment and quiz
- Reduced-motion CSS support
- Custom favicon, SEO/social metadata, robots.txt and Vercel SPA routing

## Requirements

- Node.js 20.19+ (Node 22 LTS recommended)
- npm

## Run locally

```bash
npm install
npm run dev
```

Vite prints a local URL, normally `http://localhost:5173`.

## Production build

```bash
npm run build
npm run preview
```

The production site is generated in `dist/`.

## Deploy to Vercel

1. Push this project to a GitHub repository.
2. Sign in at https://vercel.com and choose **Add New → Project**.
3. Import the `feed-lab` GitHub repository.
4. Keep the detected Vite settings (Build: `npm run build`, Output: `dist`). The included `vercel.json` already specifies them.
5. Click **Deploy**. No environment variables are required.

Every push to the connected production branch will trigger a new deployment.

## Upload to GitHub from Android (Termux)

1. Install **Termux** from F-Droid or the official Termux GitHub releases. Avoid the outdated Play Store build.
2. Download `feed-lab-ready.zip` to your phone's **Download** folder.
3. Open Termux, grant storage access, install the tools and extract the project:

```bash
termux-setup-storage
pkg update && pkg upgrade -y
pkg install nodejs-lts git unzip -y
cd ~/storage/downloads
unzip feed-lab-ready.zip
cd feed-lab-vite
```

If you extracted the ZIP with your phone's file manager instead, just `cd` into the extracted `feed-lab-vite` folder.

4. Configure your Git identity:

```bash
git config --global user.name "Your Name"
git config --global user.email "YOUR_GITHUB_EMAIL"
```

4. Create an **empty** repository on https://github.com/new named `feed-lab`. Do not add a README, license or `.gitignore` there because this project already contains them.
5. In Termux, from inside the extracted project folder, run:

```bash
git init
git branch -M main
git add .
git commit -m "Prepare FEED//LAB for deployment"
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/feed-lab.git
git push -u origin main
```

Replace `YOUR_GITHUB_USERNAME` with your GitHub username. When GitHub asks for a password over HTTPS, use a Personal Access Token (PAT), not your GitHub account password. Keep the token private; never paste it into chats or commit it to the repository. You can also use GitHub's official `gh` CLI if you already have it configured.

## Notes

- `node_modules/`, `dist/`, local environment files and Vercel's local project metadata are excluded from Git.
- This is a static frontend; no backend, API keys or environment variables are needed.
- The explanatory simulator uses a simplified illustrative model, not YouTube's private ranking algorithm or production telemetry.
