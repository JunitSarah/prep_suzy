export function Loading({ label = "Loading..." }: { label?: string }) {
  return (
    <div role="status" className="py-6 text-muted">
      {label}
    </div>
  );
}

export function ErrorBox({ message }: { message: string }) {
  return (
    <div role="alert" className="rounded-2xl bg-[#fbdddd] px-5 py-4 font-medium text-[#7d1919]">
      {message}
    </div>
  );
}

export function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div role="status" className="rounded-2xl bg-[#d8f3ec] px-5 py-4 font-medium text-good">
      {children}
    </div>
  );
}

export function Warning({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl bg-[#fff1e4] px-5 py-4 text-[#6f3200]">{children}</div>;
}

export function Empty({ message }: { message: string }) {
  return (
    <div className="rounded-[22px] border-2 border-dashed border-edge p-8 text-center text-muted">{message}</div>
  );
}
