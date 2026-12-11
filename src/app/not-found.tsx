import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-6xl font-bold text-navy">404</p>
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="text-muted">The page you are looking for has moved or no longer exists.</p>
      <Link href="/" className="rounded-lg bg-navy px-5 py-3 font-semibold text-white hover:bg-navy-dark">
        Go to home page
      </Link>
    </main>
  );
}
