/// <reference path="./.sst/platform/config.d.ts" />

export default $config({
  app(input) {
    return {
      name: "nextjs-self-hosted",
      removal: input?.stage === "production" ? "retain" : "remove",
      home: "aws",
      protect: input?.stage === "production",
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

    const appSecret = new sst.Secret("AppSecret", "local-dev-placeholder");

    const domain =
      stage === "production"
        ? {
            name: "deal-drill.com",
            dns: sst.cloudflare.dns(),
            redirects: ["www.deal-drill.com"],
          }
        : stage === "staging"
          ? {
              name: "staging.deal-drill.com",
              dns: sst.cloudflare.dns(),
            }
          : undefined;

    new sst.aws.Nextjs("Web", {
      ...(domain ? { domain } : {}),
      link: [appSecret],
      environment: {
        NEXT_PUBLIC_APP_STAGE: stage,
      },
      warm: stage === "production" ? 1 : 0,
      server: {
        memory: "1024 MB",
        architecture: "arm64",
      },
      imageOptimization: {
        memory: "1536 MB",
      },
      invalidation: {
        paths: "all",
        wait: stage === "production",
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
