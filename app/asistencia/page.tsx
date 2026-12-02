"use client";

import { FormEvent, useEffect, useState } from "react";
import { CheckCircle2, Search, UserPlus, Users } from "lucide-react";

const physicalSedes = ["SEDE_CENTRAL", "SEDE_SACOJ_CHIQUITO", "SEDE_SACOJ_GRANDE", "SEDE_VILLAS", "SEDE_COLINAS", "SEDE_MILAGRO", "NINGUNA"];
const sedeNames: Record<string, string> = {
  SEDE_CENTRAL: "Sede Central", SEDE_SACOJ_CHIQUITO: "Sede Sacoj Chiquito", SEDE_SACOJ_GRANDE: "Sede Sacoj Grande",
  SEDE_VILLAS: "Sede Villas", SEDE_COLINAS: "Sede Colinas", SEDE_MILAGRO: "Sede Milagro", SEDE_VIRTUAL: "Sede Virtual", NINGUNA: "Ninguna",
};

export default function AsistenciaPage() {
  const [step, setStep] = useState<"start" | "old" | "new" | "done">("start");
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<Array<{ id: string; fullName: string; sede: string }>>([]);
  const [selected, setSelected] = useState<{ id: string; fullName: string; sede: string } | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (step !== "old" || !search.trim()) { setResults([]); return; }
    const timeout = setTimeout(async () => {
      const response = await fetch(`/api/attendance?search=${encodeURIComponent(search)}`);
      setResults(await response.json());
    }, 250);
    return () => clearTimeout(timeout);
  }, [search, step]);

  async function markAttendance(jovenId: string) {
    const response = await fetch("/api/attendance", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ jovenId }) });
    const data = await response.json();
    setMessage(data.alreadyRegistered ? "Tu asistencia de hoy ya estaba registrada." : "¡Asistencia registrada! Que tengas una excelente jornada.");
    setStep("done");
  }

  async function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body: Record<string, unknown> = Object.fromEntries(form.entries());
    body.initialRating = form.get("initialRating");
    const response = await fetch("/api/attendance", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (response.ok) { setMessage("¡Bienvenido al grupo de jóvenes! Tu asistencia quedó registrada."); setStep("done"); }
    else setMessage((await response.json()).error || "No se pudo completar el registro.");
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-8">
      <div className="mx-auto max-w-md">
        {step === "start" && (
          <section className="pt-12 text-center">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-700 text-white"><Users /></div>
            <h1 className="text-2xl font-bold">¿Es tu primera vez asistiendo al grupo de jóvenes?</h1>
            <button onClick={() => setStep("new")} className="mt-8 flex w-full items-center justify-center gap-3 rounded-2xl bg-blue-700 px-5 py-5 font-bold text-white"><UserPlus /> Sí, es mi primera vez</button>
            <button onClick={() => setStep("old")} className="mt-3 flex w-full items-center justify-center gap-3 rounded-2xl border-2 border-blue-700 px-5 py-5 font-bold text-blue-700">No, ya he venido antes</button>
          </section>
        )}
        {step === "old" && (
          <section>
            <button onClick={() => { setStep("start"); setSelected(null); }} className="mb-6 text-sm text-slate-600">← Volver</button>
            {!selected ? <>
              <h1 className="mb-5 text-2xl font-bold">Busca tu nombre</h1>
              <div className="relative">
                <Search className="absolute left-4 top-3.5 text-slate-400" size={20} />
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Escribe tu nombre" className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-12 pr-4" />
              </div>
              <div className="mt-3 space-y-2">
                {results.map((joven) => (
                  <button key={joven.id} onClick={() => setSelected(joven)} className="w-full rounded-xl bg-white p-4 text-left shadow-sm">
                    <b>{joven.fullName}</b><p className="text-sm text-slate-500">{sedeNames[joven.sede]}</p>
                  </button>
                ))}
              </div>
            </> : (
              <div className="mt-16 text-center">
                <h1 className="text-2xl font-bold">{selected.fullName}</h1>
                <p className="mt-2 text-slate-500">{sedeNames[selected.sede]}</p>
                <button onClick={() => markAttendance(selected.id)} className="mt-8 w-full rounded-xl bg-blue-700 py-4 font-bold text-white">Marcar mi asistencia hoy</button>
              </div>
            )}
          </section>
        )}
        {step === "new" && (
          <section>
            <button onClick={() => setStep("start")} className="mb-5 text-sm text-slate-600">← Volver</button>
            <h1 className="mb-5 text-2xl font-bold">Datos de bienvenida</h1>
            <form onSubmit={register} className="space-y-4">
              {[
                ["fullName", "Nombre completo", "text"],
                ["age", "Edad", "number"],
                ["personalPhone", "Teléfono personal", "tel"],
                ["tutorName", "Nombre del tutor", "text"],
                ["tutorPhone", "Teléfono del tutor", "tel"],
              ].map(([name, label, type]) => (
                <label key={name} className="block text-sm font-semibold">{label}<input name={name} type={type} required className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3" /></label>
              ))}
              <label className="block text-sm font-semibold">Sede
                <select name="sede" required className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3">
                  {physicalSedes.map((sede) => <option key={sede} value={sede}>{sedeNames[sede]}</option>)}
                </select>
              </label>
              <fieldset><legend className="mb-2 text-sm font-semibold">¿Qué tal te pareció el grupo?</legend>
                <div className="grid grid-cols-5 gap-2">{[1,2,3,4,5,6,7,8,9,10].map((rating) => (
                  <label key={rating} className="text-center"><input className="sr-only peer" type="radio" name="initialRating" value={rating} required /><span className="flex h-11 items-center justify-center rounded-lg border peer-checked:border-blue-700 peer-checked:bg-blue-700 peer-checked:text-white">{rating}</span></label>
                ))}</div>
              </fieldset>
              <button className="mt-3 w-full rounded-xl bg-blue-700 py-4 font-bold text-white">Completar registro</button>
            </form>
          </section>
        )}
        {step === "done" && (
          <section className="pt-20 text-center">
            <CheckCircle2 className="mx-auto text-green-600" size={72} />
            <h1 className="mt-5 text-2xl font-bold">Listo</h1>
            <p className="mt-3 text-slate-600">{message}</p>
            <button onClick={() => { setStep("start"); setSelected(null); setSearch(""); setMessage(""); }} className="mt-8 rounded-xl bg-slate-900 px-6 py-3 font-bold text-white">Terminar</button>
          </section>
        )}
      </div>
    </main>
  );
}
