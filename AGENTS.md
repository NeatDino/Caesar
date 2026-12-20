# Agent Instructions

## Git Workflow

- Use Git for all changes. Run `git status --short --branch` before editing, review your diff before committing, and leave unrelated changes untouched.
- Use [Conventional Commits](https://www.conventionalcommits.org/): `type(scope): description`. The scope is optional. Examples: `feat: add a practice exercise`, `fix: improve mobile navigation`, and `docs: update project instructions`.
- For every new feature, create a feature branch, push it to `origin`, and open a pull request targeting `main`. Do not push feature changes directly to `main`.
- For changes outside the feature workflow, push verified commits to `origin/main` when deployment is needed or the user requests it. Never force-push. If a push is rejected, inspect the remote changes before proceeding.

## GitHub Pages

- The site is hosted on GitHub Pages at <https://neatdino.github.io/Caesar/> and is published from the root of `main`.
- Keep `index.html` at the repository root and use relative paths for local assets so they work under `/Caesar/`. The site uses static HTML, CSS, and JavaScript with no build step.
- Before pushing site changes, preview them locally and check the affected behavior at desktop and mobile widths. After a deployment push, check the Pages deployment in GitHub Actions and verify the live site.
