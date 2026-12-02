"use client";

import { useEffect, useState } from "react";
import { MessageCircle, Search, X } from "lucide-react";

const sedes: Record<string, string> = {
  SEDE_CENTRAL: "Sede Central", SEDE_SACOJ_CHIQUITO: "Sede Sacoj Chiquito", SEDE_SACOJ_GRANDE: "Sede Sacoj Grande",
  SEDE_VILLAS: "Sede Villas", SEDE_COLINAS: "Sede Colinas", SEDE_MILAGRO: "Sede Milagro", SEDE_VIRTUAL: "Sede Virtual", NINGUNA: "Ninguna",
};
type Joven = {
  id: string; fullName: string; age: number; sede: string; personalPhone: string; tutorName: string; tutorPhone: string;
  initialRating: number; notes: string | null; attendanceCount: number; lastAttendance: string | null; absentSaturdays: number; status: string;
  asistencias: Array<{ date: string }>;
};

export default function DashboardPage() {
  const [user, setUser] = useState<{ sede: string | null } | null>(null);
  const [scope, setScope] = useState("MIS_SEDE");
  const [specificSede, setSpecificSede] = useState("");
  const [search, setSearch] = useState("");
  const [jovenes, setJovenes] = useState<Joven[]>([]);
  const [selected, setSelected] = useState<Joven | null>(null);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    fetch("/api/auth/me").then((response) => response.json()).then((data) => {
      setUser(data);
      setScope(data?.sede ? "MIS_SEDE" : "TODOS");
    });
  }, []);

  useEffect(() => {
    const sede = scope === "MIS_SEDE" ? user?.sede : specificSede || "TODOS";
    fetch(`/api/youth?search=${encodeURIComponent(search)}&sede=${encodeURIComponent(sede || "TODOS")}`)
      .then((response) => response.json()).then(setJovenes);
  }, [scope, specificSede, search, user]);

  async function saveJoven() {
    if (!selected) return;
    await fetch(`/api/youth/${selected.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ notes }) });
    setSelected({ ...selected, notes });
  }

  async function changeSede(sede: string) {
    if (!selected) return;
    await fetch(`/api/youth/${selected.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sede }) });
    setSelected({ ...selected, sede });
  }

  const phoneLink = (phone: string) => `https://wa.me/502${phone.replace(/\D/g, "").replace(/^502/, "")}`;

  return (
    <>
      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h1 className="text-2xl font-bold">Consolidación</h1>
        <div className="flex gap-2">
          {user?.sede && <button onClick={() => setScope("MIS_SEDE")} className={`rounded-lg px-3 py-2 text-sm font-semibold ${scope === "MIS_SEDE" ? "bg-blue-700 text-white" : "bg-white"}`}>Mi Sede</button>}
          <button onClick={() => setScope("TODOS")} className={`rounded-lg px-3 py-2 text-sm font-semibold ${scope === "TODOS" ? "bg-blue-700 text-white" : "bg-white"}`}>Todos los Jóvenes</button>
        </div>
      </div>
      <div className="mb-5 grid gap-3 md:grid-cols-[1fr_220px]">
        <div className="relative"><Search className="absolute left-3 top-3 text-slate-400" size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por nombre o teléfono" className="w-full rounded-xl border bg-white py-3 pl-10 pr-3" /></div>
        <select value={specificSede} onChange={(event) => { setSpecificSede(event.target.value); setScope("TODOS"); }} className="rounded-xl border bg-white px-3 py-3">
          <option value="">Todas las sedes</option>{Object.entries(sedes).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
        </select>
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {jovenes.map((joven) => (
          <button key={joven.id} onClick={() => { setSelected(joven); setNotes(joven.notes || ""); }} className="rounded-2xl border-l-4 bg-white p-4 text-left shadow-sm"
            style={{ borderLeftColor: joven.status === "CRITICO" ? "#dc2626" : joven.status === "ALERTA" ? "#f97316" : "#16a34a" }}>
            <div className="flex items-start justify-between gap-3"><div><h2 className="font-bold">{joven.fullName}</h2><p className="text-sm text-slate-500">{sedes[joven.sede]}</p></div>
              <span className={`h-3 w-3 rounded-full ${joven.status === "CRITICO" ? "bg-red-600" : joven.status === "ALERTA" ? "bg-orange-500" : "bg-green-600"}`} /></div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-lg bg-slate-50 p-2"><b className="block text-base">{joven.attendanceCount}</b>Asistencias</div>
              <div className="rounded-lg bg-slate-50 p-2"><b className="block text-base">{joven.absentSaturdays}</b>Sábados</div>
              <div className="rounded-lg bg-slate-50 p-2"><b className="block text-xs">{joven.lastAttendance ? new Date(joven.lastAttendance).toLocaleDateString("es-GT") : "Nunca"}</b>Última</div>
            </div>
          </button>
        ))}
      </div>
      {selected && (
        <div className="fixed inset-0 z-40 flex items-end bg-black/40 md:items-center md:justify-center">
          <div className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 md:max-w-lg md:rounded-3xl">
            <div className="flex items-start justify-between"><div><h2 className="text-xl font-bold">{selected.fullName}</h2><p className="text-sm text-slate-500">{selected.age} años · Calificación inicial {selected.initialRating}/10</p></div><button onClick={() => setSelected(null)}><X /></button></div>
            <div className="mt-5 grid gap-3">
              <label className="text-sm font-semibold">Sede<select value={selected.sede} onChange={(event) => changeSede(event.target.value)} className="mt-1 w-full rounded-lg border p-3">{Object.entries(sedes).map(([key, name]) => <option key={key} value={key}>{name}</option>)}</select></label>
              <div className="grid grid-cols-2 gap-3"><a href={phoneLink(selected.personalPhone)} target="_blank" className="flex items-center justify-center gap-2 rounded-xl bg-green-600 p-3 text-sm font-bold text-white"><MessageCircle size={18} />Joven</a><a href={phoneLink(selected.tutorPhone)} target="_blank" className="flex items-center justify-center gap-2 rounded-xl bg-green-700 p-3 text-sm font-bold text-white"><MessageCircle size={18} />Tutor</a></div>
              <p className="text-sm"><b>Tel. personal:</b> {selected.personalPhone}<br /><b>Tutor:</b> {selected.tutorName} · {selected.tutorPhone}</p>
              <label className="text-sm font-semibold">Notas de seguimiento<textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={4} className="mt-1 w-full rounded-lg border p-3" /></label>
              <button onClick={saveJoven} className="rounded-xl bg-blue-700 py-3 font-bold text-white">Guardar notas</button>
              <div><b className="text-sm">Historial de asistencia</b><div className="mt-2 flex flex-wrap gap-2">{selected.asistencias?.map((item, index) => <span key={index} className="rounded-full bg-slate-100 px-3 py-1 text-xs">{new Date(item.date).toLocaleDateString("es-GT")}</span>)}</div></div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
