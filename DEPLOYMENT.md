# SAMIN Home Tutors — Frontend Deployment & Environment Guide

**Last updated:** 26 December 2026  
**Frontend repository:** `deji911/samin-tutor`  
**Hosting:** Vercel  
**Production branch:** `main`  
**Staging branch:** `staging`

## 1. Environment overview

SAMIN Home Tutors uses separate staging and production environments. Changes must be tested in staging before they are promoted to production.

| Environment | Frontend | Backend API | Database |
|---|---|---|---|
| Local development | Local frontend | Local Laravel API | Local database |
| Staging / Preview | Vercel Preview | Render API: `https://online-lesson-backend.onrender.com` | Supabase staging database |
| Production | `https://www.saminhometutors.com` | Litehost API: `https://api.saminhometutors.com` | Litehost production PostgreSQL |

**Important:** Staging must never use the production API or production database. Production must never use the staging API or staging database.

## 2. Git branches and Vercel deployments

The Git branch determines the Vercel deployment environment:

| Git branch | Vercel environment | Purpose |
|---|---|---|
| `staging` | Preview | Development, QA and tester review |
| `main` | Production | Live website |

### Push to staging — creates/updates Preview

Make frontend changes locally, then use:

```powershell
git switch staging
git pull origin staging
# Make and test your changes
git add .
git commit -m "describe your changes"
git push origin staging
```

Vercel automatically builds and deploys the latest `staging` commit as a Preview deployment.

**Staging tester URL:**

https://samin-tutor-git-staging-deji-74d29c2f.vercel.app/

Share this URL with testers. The staging domain has been added to Vercel Deployment Protection Exceptions so visitors can access it without logging into Vercel. Keep this exception limited to the staging domain.

### Promote approved changes to production

Do not push ordinary development work directly to `main`.

After staging has been tested and approved:

1. Open the GitHub repository: `https://github.com/deji911/samin-tutor`.
2. Create a Pull Request with **base: `main`** and **compare: `staging`**.
3. Review the changes and confirm they are ready for release.
4. Merge the Pull Request.

Vercel automatically creates a Production deployment from the updated `main` branch.

**Production website:**

https://www.saminhometutors.com/

A push or merge to `main` is a live production release. Only merge when the changes are approved.

## 3. Environment variables

The Vercel project has environment-specific configuration.

- **Preview:** `NEXT_PUBLIC_API_URL` must point to `https://online-lesson-backend.onrender.com`.
- **Production:** `NEXT_PUBLIC_API_URL` must point to `https://api.saminhometutors.com`.

When changing environment variables in Vercel, select the correct environment (Preview or Production). A change to an environment variable normally requires a new deployment before the deployment uses the updated value.

Never put database credentials, API secrets, private keys or other server-only secrets in `NEXT_PUBLIC_` variables. Values with the `NEXT_PUBLIC_` prefix are exposed to browser-side code.

## 4. Backend deployment relationship

The frontend and backend have separate GitHub repositories and separate deployment processes.

| Component | Staging branch / host | Production branch / host |
|---|---|---|
| Frontend | `deji911/samin-tutor` → `staging` → Vercel Preview | `deji911/samin-tutor` → `main` → Vercel Production |
| Backend | `deji911/online-lesson-backend` → `staging` → Render | `deji911/online-lesson-backend` → `main` → Litehost |

A frontend Preview deployment uses the Render staging API. The production frontend uses the Litehost production API.

A frontend deployment does not deploy the backend, and a backend deployment does not deploy the frontend. Deploy each repository through its own branch workflow.

## 5. Tester instructions

Give testers the staging URL:

https://samin-tutor-git-staging-deji-74d29c2f.vercel.app/

Ask them to:

- Use the staging website for testing, not the live production website.
- Report bugs, unexpected behaviour and screenshots where useful.
- Avoid entering real customer information or sensitive production data.
- Confirm when their testing is complete.

The staging URL is publicly accessible. Do not treat it as a private or confidential site. Test accounts and test data should be used.

## 6. Release checklist

Before merging `staging` into `main`, confirm:

- [ ] The latest frontend changes are pushed to `staging`.
- [ ] Vercel Preview deployment is successful.
- [ ] Preview uses the Render staging API.
- [ ] Staging backend uses the Supabase staging database.
- [ ] Login, registration and relevant user journeys have been tested.
- [ ] Testers have reviewed the changes.
- [ ] No unintended secrets, debug settings or test-only configuration are included.
- [ ] The Pull Request targets `main` and has been reviewed.

After merging:

- [ ] Confirm Vercel Production deployment is successful.
- [ ] Open `https://www.saminhometutors.com/`.
- [ ] Verify the live website is using the Litehost production API.
- [ ] Perform a basic production smoke test without destructive actions.

## 7. Important safety rules

1. **Develop on `staging`, not `main`.**
2. **Push to `staging` for Preview deployments.**
3. **Merge `staging` into `main` only after approval.**
4. **A push or merge to `main` triggers a production deployment.**
5. Never configure the Preview frontend to use the Litehost production API or database.
6. Never configure the Production frontend to use the Render staging API or Supabase staging database.
7. Do not share production credentials or authentication tokens with testers.
8. Keep the Vercel Deployment Protection Exception limited to the staging preview domain.
9. Check the target branch before every push:

```powershell
git branch --show-current
```

If the output is `main`, stop and switch to `staging` before doing ordinary development work.

---

## Quick reference

| What you want to do | Action |
|---|---|
| Update the tester website | Push frontend changes to `staging` |
| Test changes before release | Open the Vercel staging Preview URL |
| Release approved changes | Merge `staging` into `main` on GitHub |
| Update the live website | Vercel automatically deploys the new `main` commit |
| Check your current branch | `git branch --show-current` |

**Release principle: Staging first. Test and approve. Production only after merge to `main`.**
