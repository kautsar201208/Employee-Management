import type { ReactNode } from "react";
import { UserSidebarProvider } from "./_components/user-sidebar-context";

export default function HomepageLayout({ children }: { children: ReactNode }) {
  return (
    <UserSidebarProvider>
      <div className="min-h-screen bg-[#EDF1F9] flex flex-col">
        {children}
      </div>
    </UserSidebarProvider>
  );
}
