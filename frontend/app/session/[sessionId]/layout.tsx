import { Suspense } from "react";

export default function SessionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-2xl mx-auto p-6 text-center">
          <p className="text-2xl font-bold text-primary animate-pulse">Loading session...</p>
        </div>
      }
    >
      {children}
    </Suspense>
  );
}
