export const revalidate = 60;

export default function IsrDemoPage() {
  return (
    <main className="mx-auto max-w-xl p-8 font-sans">
      <h1 className="text-2xl font-semibold">ISR demo</h1>
      <p className="mt-4 text-zinc-600 dark:text-zinc-400">
        This page uses revalidate = 60. OpenNext stores ISR output in S3; revalidation runs
        on Lambda.
      </p>
      <p className="mt-4 text-sm text-zinc-500">
        Generated at{" "}
        <time dateTime={new Date().toISOString()}>{new Date().toISOString()}</time>
      </p>
    </main>
  );
}
