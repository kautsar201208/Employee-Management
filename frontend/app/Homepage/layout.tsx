import type { ReactNode } from "react";
import { UserSidebarProvider } from "./_components/user-sidebar-context";
import UserSidebar from "./_components/user-sidebar";

export default function HomepageLayout({ children }: { children: ReactNode }) {
  return (
    <UserSidebarProvider>
      <main className="dashboard-shell min-h-screen bg-[#F4F6FB]">
        <UserSidebar />
        <section className="flex-1 flex flex-col min-w-0 md:[grid-column:2]">
          {children}
        </section>
      </main>
    </UserSidebarProvider>
  );
}

