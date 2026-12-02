"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Download, Printer, Trash2 } from "lucide-react";

const allSedes = ["SEDE_CENTRAL","SEDE_SACOJ_CHIQUITO","SEDE_SACOJ_GRANDE","SEDE_VILLAS","SEDE_COLINAS","SEDE_MILAGRO","SEDE_VIRTUAL","NINGUNA"];
const sedeNames: Record<string, string> = { SEDE_CENTRAL:"Sede Central",SEDE_SACOJ_CHIQUITO:"Sede Sacoj Chiquito",SEDE_SACOJ_GRANDE:"Sede Sacoj Grande",SEDE_VILLAS:"Sede Villas",SEDE_COLINAS:"Sede Colinas",SEDE_MILAGRO:"Sede Milagro",SEDE_VIRTUAL:"Sede Virtual",NINGUNA:"Ninguna" };
type UserItem = { id: string; name: string; username: string; role: string; sede: string | null; isTreasurer: boolean };

export default function AdminPage() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [editing, setEditing] = useState<UserItem | null>(null);
  const qrRef = useRef<HTMLDivElement>(null);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
    load();
  }, []);
  function load() { fetch("/api/users").then((response) => response.json()).then(setUsers); }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body: Record<string, unknown> = Object.fromEntries(form.entries());
    body.isTreasurer = form.get("isTreasurer") === "on";
    const response = await fetch(editing ? `/api/users/${editing.id}` : "/api/users", { method: editing ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (response.ok) { setEditing(null); (event.target as HTMLFormElement).reset(); load(); }
  }

  async function remove(id: string) {
    if (!confirm("¿Eliminar esta cuenta?")) return;
    await fetch(`/api/users/${id}`, { method: "DELETE" });
    load();
  }

  function downloadQr() {
    const canvas = qrRef.current?.querySelector("canvas");
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = "qr-asistencia.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  return (
    <>
      <h1 className="mb-5 text-2xl font-bold">Administración</h1>
      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div>
          <form onSubmit={submit} className="mb-5 grid gap-3 rounded-2xl bg-white p-4 shadow-sm md:grid-cols-2">
            <h2 className="text-lg font-bold md:col-span-2">{editing ? `Editar a ${editing.name}` : "Crear cuenta"}</h2>
            <input name="name" defaultValue={editing?.name || ""} required placeholder="Nombre completo" className="rounded-lg border px-3 py-3" />
            <input name="username" defaultValue={editing?.username || ""} required placeholder="Usuario" className="rounded-lg border px-3 py-3" />
            <input name="password" type="password" required={!editing} placeholder={editing ? "Nueva contraseña (opcional)" : "Contraseña inicial"} className="rounded-lg border px-3 py-3" />
            <select name="role" defaultValue={editing?.role || "LIDER"} className="rounded-lg border px-3 py-3"><option value="LIDER">Líder</option><option value="ADMIN">Administrador</option></select>
            <select name="sede" defaultValue={editing?.sede || "NINGUNA"} className="rounded-lg border px-3 py-3">{allSedes.map((sede) => <option key={sede} value={sede}>{sedeNames[sede]}</option>)}</select>
            <label className="flex items-center gap-3 rounded-lg border px-3 py-3"><input type="checkbox" name="isTreasurer" defaultChecked={editing?.isTreasurer} /> Asignar permisos de tesorero</label>
            <div className="flex gap-2 md:col-span-2"><button className="rounded-lg bg-blue-700 px-5 py-3 font-bold text-white">{editing ? "Guardar cambios" : "Crear usuario"}</button>{editing && <button type="button" onClick={() => setEditing(null)} className="rounded-lg border px-5 py-3">Cancelar</button>}</div>
          </form>
          <div className="overflow-hidden rounded-2xl bg-white shadow-sm"><table className="w-full text-left text-sm"><thead className="border-b bg-slate-50"><tr><th className="p-3">Nombre</th><th className="p-3">Usuario</th><th className="p-3">Rol</th><th className="p-3">Acciones</th></tr></thead><tbody>{users.map((user) => <tr key={user.id} className="border-b"><td className="p-3"><b>{user.name}</b><p className="text-xs text-slate-500">{user.sede ? sedeNames[user.sede] : "Sin sede"}{user.isTreasurer ? " · Tesorería" : ""}</p></td><td className="p-3">{user.username}</td><td className="p-3">{user.role}</td><td className="p-3"><div className="flex gap-2"><button onClick={() => setEditing(user)} className="rounded border px-2 py-1">Editar</button><button onClick={() => remove(user.id)} className="rounded bg-red-50 p-2 text-red-600"><Trash2 size={15} /></button></div></td></tr>)}</tbody></table></div>
        </div>
        <aside className="h-fit rounded-2xl bg-white p-5 text-center shadow-sm">
          <h2 className="mb-4 text-lg font-bold">Código QR de asistencia</h2>
          <div ref={qrRef} className="mx-auto flex w-fit rounded-xl border p-3">{origin && <QRCodeCanvas value={`${origin}/asistencia`} size={220} level="H" />}</div>
          <div className="mt-4 flex gap-2"><button onClick={downloadQr} className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-700 px-3 py-3 text-sm font-bold text-white"><Download size={17} />Descargar</button><button onClick={() => window.print()} className="flex flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-3 text-sm font-bold"><Printer size={17} />Imprimir</button></div>
        </aside>
      </div>
    </>
  );
}
