import type { ReactNode } from "react";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-[#031216] text-[#F4FBFC]">
      {/* Future Sidebar and Header will be rendered here */}
      <main className="flex-1">{children}</main>
    </div>
  );
}
