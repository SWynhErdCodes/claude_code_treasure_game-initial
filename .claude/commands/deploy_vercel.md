Deploy this project's frontend to Vercel as a static site. Follow every step below in order.

## Step 1 — Ensure Vercel CLI is installed

Run `vercel --version`. If the command is not found, install it:

```
npm install -g vercel
```

## Step 2 — Ensure the user is logged in

Run `vercel whoami`. If it returns an error or says "not logged in", tell the user to log in by running:

```
! vercel login
```

(The `!` prefix runs it in the Claude Code terminal so the interactive login appears in the conversation.) Wait for the user to confirm they are logged in before continuing.

## Step 3 — Create or verify vercel.json

Check if `vercel.json` exists in the project root. If it does not exist, create it with this exact content:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "build",
  "framework": "vite"
}
```

If it already exists, make sure `outputDirectory` is set to `"build"` (this project uses `./build/` instead of Vite's default `dist/`).

## Step 4 — Run a production build

```
npm run build
```

If the build fails, investigate and fix the error before continuing.

## Step 5 — Deploy to Vercel

```
vercel --prod --yes
```

Capture the output. The final URL will appear on a line like:
```
✅  Production: https://your-project-name.vercel.app
```

## Step 6 — Report the result

Tell the user:
- The live URL where their project is deployed
- That the **game is fully playable** (chest-opening, scoring, animations all work)
- That **sign-up / sign-in / score history are disabled** in this deployment because the Express backend uses SQLite, which requires a persistent server. To enable those features they would need to migrate the database to a hosted service (e.g., Turso, PlanetScale) and convert `server/` to Vercel serverless functions or deploy the backend separately (e.g., Railway, Render).
