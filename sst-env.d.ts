import "sst";

declare module "sst" {
  interface Resource {
    AppSecret: {
      value: string;
    };
  }
}
