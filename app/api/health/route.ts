import { Resource } from "sst";

export const dynamic = "force-dynamic";

function secretLinked(): boolean {
  try {
    return Boolean(Resource.AppSecret?.value);
  } catch {
    return false;
  }
}

export async function GET() {
  return Response.json({
    ok: true,
    stage: process.env.NEXT_PUBLIC_APP_STAGE ?? "unknown",
    secretLinked: secretLinked(),
  });
}
