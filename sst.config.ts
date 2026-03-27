import "./.sst/platform/config.d.ts";

export default $config({
  app(input) {
    return {
      name: "nextjs-self-hosted",
      removal: input?.stage === "production" ? "retain" : "remove",
      home: "aws",
    };
  },
  async run() {
    new sst.aws.Nextjs("DealDrill", {
      domain: "deal-drill.com",
    });
  },
});
