/// <reference path="./.sst/platform/config.d.ts" />

const DOMAIN = "deal-drill.com";
const PRODUCTION_STAGE = "production";
const STAGING_STAGE = "staging";

export default $config({
  app(input) {
    return {
      name: "nextjs-self-hosted",
      // removal: input?.stage === PRODUCTION_STAGE ? "retain" : "remove",
      removal: "remove",
      home: "aws",
      // protect: input?.stage === PRODUCTION_STAGE,
      protect: false,
      providers: {
        aws: {
          version: "7.20.0",
          region: process.env.AWS_REGION ?? "us-east-1",
        },
        cloudflare: "6.13.0",
      },
    };
  },
  async run() {
    const stage = $app.stage;

    // This secret demonstrates how to link a secret to an SST resource.
    const appSecret = new sst.Secret("AppSecret", "local-dev-placeholder");

    const domain =
      stage === PRODUCTION_STAGE
        ? {
            name: DOMAIN,
            dns: sst.cloudflare.dns(),
            redirects: [`www.${DOMAIN}`],
          }
        : stage === STAGING_STAGE
        ? {
            name: `${STAGING_STAGE}.${DOMAIN}`,
            dns: sst.cloudflare.dns(),
          }
        : undefined;

    new sst.aws.Nextjs("Web", {
      ...(domain ? { domain } : {}),
      link: [appSecret],
      environment: {
        NEXT_PUBLIC_APP_STAGE: stage,
      },
      warm: stage === PRODUCTION_STAGE ? 1 : 0,
      server: {
        memory: "1024 MB",
        architecture: "arm64",
      },
      imageOptimization: {
        memory: "1536 MB",
      },
      invalidation: {
        paths: "all",
        wait: stage === PRODUCTION_STAGE,
      },
      transform: {
        server: (args) => {
          args.logging = {
            retention: "2 weeks",
            format: "json",
          };
        },
        imageOptimizer: (args) => {
          args.logging = {
            retention: "2 weeks",
            format: "json",
          };
        },
      },
    });
  },
});
