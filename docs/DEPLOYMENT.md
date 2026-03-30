# Deployment (SST on AWS)

## Stages and domains

| Stage                        | Custom domain                  | Notes                                      |
| ---------------------------- | ------------------------------ | ------------------------------------------ |
| `production`                 | `deal-drill.com`, `www` → apex | Cloudflare DNS via `sst.cloudflare.dns()`  |
| `staging`                    | `staging.deal-drill.com`       | Add this hostname in Cloudflare if needed  |
| Other (e.g. `dev`, `pr-123`) | None (CloudFront URL only)     | No `CLOUDFLARE_API_TOKEN` required for DNS |

## CI workflows

| Workflow | File | Trigger | Stage |
| -------- | ---- | ------- | ----- |
| Preview & staging | [`deploy.yml`](../.github/workflows/deploy.yml) | Push **`main`**, PR open/sync, manual run (redeploy **staging**) | `staging`, `pr-<n>` |
| Production | [`deploy-production.yml`](../.github/workflows/deploy-production.yml) | Manual only | `production` |

**Flow:** merge to `main` → staging; when ready, **Actions → Deploy production → Run workflow** (branch selector defaults to `main`). Same-repo PRs get **`pr-<n>`** previews; stacks removed on PR close (fork PRs: no secrets). Optional: **Settings → Environments → `production`** → reviewers / wait timers (job uses `environment: production`).

**OIDC:** The IAM role must trust the GitHub issuer for every trigger you use (`push`/`pull_request`/`workflow_dispatch`; with a GitHub Environment, `sub` may include `:environment:production`). A single **`StringLike`** `repo:OWNER/REPO:*` on `token.actions.githubusercontent.com:sub` covers experimentation; tighten to exact `sub` values later.

## CLI deploys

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
