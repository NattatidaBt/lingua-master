export default function WordLoading() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="h-5 w-40 animate-pulse rounded bg-surface-2" />
      <div className="card space-y-4 p-8">
        <div className="h-6 w-32 animate-pulse rounded-full bg-surface-2" />
        <div className="h-12 w-56 animate-pulse rounded-xl bg-surface-2" />
        <div className="h-5 w-40 animate-pulse rounded bg-surface-2" />
        <div className="h-16 w-full animate-pulse rounded-xl bg-surface-2" />
      </div>
    </div>
  );
}
