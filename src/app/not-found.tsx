export default function notFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24">
      <p className="font-mono text-xs text-primary">404</p>
      <h1 className="mt-2 text-3xl font-semibold">No page at this path</h1>
      <p className="mt-3 text-muted-foreground">
        The route does not exist yet. If you followed an internal link, that is
        a site bug — please say so via Contact.
      </p>
    </div>
  );
}
