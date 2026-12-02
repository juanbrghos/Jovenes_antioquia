"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: form.get("username"), password: form.get("password") }),
    });
    if (response.ok) router.push("/dashboard");
    else setError((await response.json()).error || "No se pudo iniciar sesión");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-5">
      <form onSubmit={submit} className="w-full max-w-md rounded-3xl bg-white p-7 shadow-xl">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-blue-700"><LockKeyhole /></div>
          <h1 className="text-2xl font-bold">Acceso al panel</h1>
        </div>
        {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <label className="block text-sm font-semibold">Usuario</label>
        <input name="username" autoComplete="username" required className="mt-2 mb-5 w-full rounded-xl border border-slate-300 px-4 py-3" />
        <label className="block text-sm font-semibold">Contraseña</label>
        <input name="password" type="password" autoComplete="current-password" required className="mt-2 mb-6 w-full rounded-xl border border-slate-300 px-4 py-3" />
        <button className="w-full rounded-xl bg-blue-700 px-4 py-3 font-bold text-white">Iniciar sesión</button>
      </form>
    </main>
  );
}
