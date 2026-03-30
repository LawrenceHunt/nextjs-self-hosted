# Deployment (SST on AWS)

## Stages and domains

| Stage                        | Custom domain                  | Notes                                      |
| ---------------------------- | ------------------------------ | ------------------------------------------ |
| `production`                 | `deal-drill.com`, `www` → apex | Cloudflare DNS via `sst.cloudflare.dns()`  |
| `staging`                    | `staging.deal-drill.com`       | Add this hostname in Cloudflare if needed  |
| Other (e.g. `dev`, `pr-123`) | None (CloudFront URL only)     | No `CLOUDFLARE_API_TOKEN` required for DNS |

## CI workflows (recommended flow)

| Workflow | Trigger | SST stage |
| -------- | ------- | --------- |
| **Deploy preview & staging** (`.github/workflows/deploy.yml`) | Push to `main`, PR open/sync, manual “Run workflow” (redeploy **staging**) | `staging` on `main` / dispatch; `pr-<n>` on PRs |
| **Deploy production** (`.github/workflows/deploy-production.yml`) | **Manual** (`workflow_dispatch` only) | `production` |

**Flow:** Merge to `main` → **staging** updates automatically. When staging looks good, run **Actions → Deploy production → Run workflow** to promote the same codebase to **production** (checkout is the branch you select, default `main`).

**GitHub Environment (optional):** The production job uses `environment: production`. In **Repo → Settings → Environments → production**, add **required reviewers** or **wait timers** so production deploys need approval (closest to Vercel-style promotion).

### Pull request previews

Each **open PR** from this repository gets a stage **`pr-<number>`**; stacks are **removed** when the PR closes. Fork PRs do not receive previews (no secrets).

### IAM (OIDC)

The deploy role must trust GitHub OIDC for every event type you use. Typical subject claims:

- **Push to `main`:** `repo:OWNER/REPO:ref:refs/heads/main`
- **Pull request:** `repo:OWNER/REPO:pull_request`
- **Manual workflow (`workflow_dispatch`):** often `repo:OWNER/REPO:ref:refs/heads/main` when the workflow is run from the default branch

If you use a **GitHub Environment** named `production`, GitHub may emit **`repo:OWNER/REPO:environment:production`** for that job—add that to the role trust policy if assume-role fails only on the production workflow.

Use a **StringLike** on `repo:OWNER/REPO:*` while iterating, then tighten.

### Local / CLI

```bash
npx sst deploy --stage production
npx sst deploy --stage staging
npx sst deploy --stage dev
```

Production uses `removal: retain` and `protect: true` in `sst.config.ts` (blocks `sst remove` on production).

## Cloudflare (DNS only)

The app runs on AWS (CloudFront, ACM in `us-east-1`). The domain can stay in Cloudflare.

1. Create an API token with permission to edit DNS for the zone.
2. Local: `export CLOUDFLARE_API_TOKEN=...`
3. GitHub: store the same value in the `CLOUDFLARE_API_TOKEN` secret (needed for **staging** and **production** custom domains).

## AWS credentials

- **Local:** AWS CLI or `AWS_PROFILE` in `us-east-1` (or `AWS_REGION`).
- **CI:** OIDC; put the role ARN in `AWS_ROLE_ARN`.

## Secrets

`AppSecret` is defined in `sst.config.ts` and linked to the Next.js app. Set per stage:

```bash
npx sst secret set AppSecret "your-value" --stage production
npx sst secret set AppSecret "your-staging-value" --stage staging
```

## Smoke test after deploy

```bash
BASE_URL=https://your-cloudfront-or-domain.example npm run smoke
```

## Observability baseline

Server and image-optimization Lambdas use **JSON logs** and **2-week** CloudWatch log retention (see `transform` in `sst.config.ts`). CloudFront access logs are optional and not enabled by default.
