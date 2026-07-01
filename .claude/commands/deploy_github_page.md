Deploy this project's frontend to GitHub Pages as a static site. Follow every step below in order.

## Step 1 — Ensure Git is initialized

Run `git status` to check if the project is a git repository.

If it is not (error: "not a git repository"), initialize one and make an initial commit:

```
git init
git add .
git commit -m "Initial commit"
```

## Step 2 — Ensure GitHub CLI is installed

Run `gh --version`. If not found, tell the user to install it from https://cli.github.com and re-run this command after installation.

## Step 3 — Ensure the user is logged in to GitHub

Run `gh auth status`. If not logged in, tell the user to authenticate by running:

```
! gh auth login
```

(The `!` prefix runs it in the Claude Code terminal so the interactive login appears in the conversation.) Wait for the user to confirm they are logged in before continuing.

## Step 4 — Create or verify GitHub remote

Run `git remote -v` to check if an `origin` remote already exists.

**If no remote exists**, get the current directory name to use as the repo name, then create a public GitHub repository and push the code:

```
gh repo create <directory-name> --public --source=. --remote=origin --push
```

Replace `<directory-name>` with the actual name of the current working directory.

**If a remote already exists**, verify it points to GitHub (the URL should contain `github.com`). If it does not, stop and ask the user to clarify.

## Step 5 — Get the repository owner and name

Run the following to capture the owner (username) and repo name:

```
gh repo view --json name,owner --jq '"\(.owner.login) \(.name)"'
```

Save the two values as OWNER and REPO_NAME. You will need them in later steps.

## Step 6 — Configure Vite base path for GitHub Pages

Read `vite.config.ts`. GitHub Pages hosts the site at `https://<OWNER>.github.io/<REPO_NAME>/`, so Vite must know the sub-path.

- If `base` is **not** present in `defineConfig({...})`, add `base: '/<REPO_NAME>/',` as the first property inside `defineConfig`.
- If `base` is **already set**, update it to `'/<REPO_NAME>/'`.

After editing, commit the change:

```
git add vite.config.ts
git commit -m "Set Vite base path for GitHub Pages"
git push origin main
```

(If the default branch is `master` instead of `main`, use `master`.)

## Step 7 — Install gh-pages

Check `package.json` to see if `gh-pages` is listed under `devDependencies`. If it is not, install it:

```
npm install --save-dev gh-pages
```

## Step 8 — Run a production build

```
npm run build
```

If the build fails, investigate and fix the error before continuing.

## Step 9 — Deploy the build folder to GitHub Pages

Push the contents of `build/` to the `gh-pages` branch:

```
npx gh-pages -d build
```

## Step 10 — Enable GitHub Pages on the repository (if not already enabled)

Run:

```
gh api "repos/OWNER/REPO_NAME/pages" --method POST -f "source[branch]=gh-pages" -f "source[path]=/" 2>/dev/null || true
```

Replace `OWNER` and `REPO_NAME` with the actual values from Step 5. If Pages is already enabled, the error is safe to ignore.

## Step 11 — Report the result

Tell the user:
- The live URL: `https://<OWNER>.github.io/<REPO_NAME>/`
- It may take **1–2 minutes** for GitHub Pages to publish the site after the first deployment.
- The **game is fully playable** (chest-opening, scoring, animations all work).
- **Sign-up / sign-in / score history are disabled** in this deployment because the Express backend uses SQLite, which requires a persistent server. To enable those features they would need to host the backend separately (e.g., Railway, Render) and update the API base URL in the frontend.
