"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CalendarCheck, CircleDollarSign, LayoutDashboard, LogOut, Users } from "lucide-react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);

  useEffect(() => {
    fetch("/api/auth/me").then((response) => response.json()).then(setUser);
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  const links = [
    { href: "/dashboard", label: "Consolidación", icon: LayoutDashboard },
    { href: "/dashboard/tesoreria", label: "Tesorería", icon: CircleDollarSign },
  ];
  if (user?.role === "ADMIN") links.push({ href: "/dashboard/admin", label: "Administración", icon: Users });

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-blue-950 px-5 py-4 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div><p className="font-bold">Ministerio de Jóvenes</p><p className="text-xs text-blue-200">{user?.name || "Cargando..."}</p></div>
          <button onClick={logout} title="Cerrar sesión" className="rounded-lg p-2 hover:bg-white/10"><LogOut size={20} /></button>
        </div>
      </header>
      <nav className="sticky top-0 z-20 border-b bg-white px-3">
        <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto">
          {links.map((link) => {
            const Icon = link.icon;
            const active = pathname === link.href;
            return <Link key={link.href} href={link.href} className={`flex items-center gap-2 whitespace-nowrap px-4 py-3 text-sm font-semibold ${active ? "border-b-2 border-blue-700 text-blue-700" : "text-slate-500"}`}><Icon size={17} />{link.label}</Link>;
          })}
        </div>
      </nav>
      <main className="mx-auto max-w-6xl p-4 md:p-6">{children}</main>
    </div>
  );
}
