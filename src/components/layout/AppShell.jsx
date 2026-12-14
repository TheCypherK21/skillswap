export function AppShell({ children }) {
  return <div className="min-h-screen bg-[#f7f8fc]"><div className="pointer-events-none fixed inset-x-0 top-0 -z-0 h-72 bg-gradient-to-b from-blue-50/80 to-transparent" />{children}</div>;
}