import Link from "next/link";
import { QrCode, ShieldCheck } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-950 to-slate-900 px-5 py-10 text-white">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-md flex-col justify-center">
        <div className="mb-10 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10">
            <QrCode size={34} />
          </div>
          <h1 className="text-3xl font-bold">Ministerio de Jóvenes</h1>
          <p className="mt-3 text-blue-100">Bienvenido. Registra tu asistencia de forma rápida y sencilla.</p>
        </div>
        <Link href="/asistencia" className="flex items-center justify-center gap-3 rounded-2xl bg-white px-6 py-5 text-lg font-bold text-blue-950 shadow-xl">
          <QrCode size={24} /> Registrar asistencia
        </Link>
        <Link href="/login" className="mt-5 flex items-center justify-center gap-2 text-sm text-blue-100">
          <ShieldCheck size={17} /> Acceso Líderes / Admin
        </Link>
      </div>
    </main>
  );
}
