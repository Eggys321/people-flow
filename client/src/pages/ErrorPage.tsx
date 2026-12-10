import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom';

// Root errorElement — catches any render/loader error from any route instead
// of falling through to React Router's default "Hey developer" overlay.
export function ErrorPage() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? error.statusText || `Error ${error.status}`
    : error instanceof Error
      ? error.message
      : 'Something unexpected happened.';

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-white px-6 text-center">
      <div className="flex size-12 items-center justify-center rounded-xl bg-primary">
        <span className="text-[22px] font-extrabold text-primary-text-on">P</span>
      </div>
      <h1 className="text-2xl font-extrabold tracking-[-0.5px] text-text">Something went wrong</h1>
      <p className="max-w-105 text-[15px] text-text-muted">
        We hit an unexpected error. Try reloading the page — if it keeps happening, let us know what you were doing.
      </p>
      {import.meta.env.DEV && (
        <p className="max-w-125 rounded-lg bg-surface-tint-3 px-4 py-2.5 font-mono text-xs text-text-muted">
          {message}
        </p>
      )}
      <Link
        to="/"
        className="cursor-pointer rounded-[11px] bg-primary px-6 py-3 text-[14.5px] font-bold text-primary-text-on"
      >
        Take me back
      </Link>
    </div>
  );
}
