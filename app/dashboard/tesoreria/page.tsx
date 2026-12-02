"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";

type EventItem = {
  id: string;
  title: string;
  eventDate: string;
  amount: number;
  description: string | null;
  createdBy: { name: string };
};

type ExpenseItem = {
  id: string;
  title: string;
  reason: string;
  expenseDate: string;
  amount: number;
  createdBy: { name: string; username: string };
};

type SessionUser = { role: string; isTreasurer: boolean };

const formatQuetzales = (amount: number) =>
  `Q ${amount.toLocaleString("es-GT", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function TreasuryPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [editingExpense, setEditingExpense] = useState<ExpenseItem | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [eventsResponse, expensesResponse] = await Promise.all([
        fetch("/api/events"),
        fetch("/api/egresos"),
      ]);
      if (!eventsResponse.ok || !expensesResponse.ok) {
        throw new Error("No se pudieron cargar los movimientos de tesorería.");
      }
      const [eventsData, expensesData] = await Promise.all([
        eventsResponse.json() as Promise<EventItem[]>,
        expensesResponse.json() as Promise<ExpenseItem[]>,
      ]);
      setEvents(eventsData);
      setExpenses(expensesData);
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Ocurrió un error al cargar los movimientos.");
    }
  }, []);

  useEffect(() => {
    void load();
    fetch("/api/auth/me")
      .then((response) => {
        if (!response.ok) throw new Error("No se pudo consultar la sesión.");
        return response.json();
      })
      .then(setUser)
      .catch(() => setError("No se pudo verificar el usuario autenticado."));
  }, [load]);

  async function submitEvent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const body = {
      title: form.get("title"),
      eventDate: form.get("eventDate"),
      amount: form.get("amount"),
      description: form.get("description"),
    };
    const response = await fetch(editingEvent ? `/api/events/${editingEvent.id}` : "/api/events", {
      method: editingEvent ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      setError("No se pudo guardar el evento de recaudación.");
      return;
    }
    setEditingEvent(null);
    formElement.reset();
    await load();
  }

  async function submitExpense(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const body = {
      title: form.get("expenseTitle"),
      reason: form.get("reason"),
      expenseDate: form.get("expenseDate"),
      amount: form.get("expenseAmount"),
    };
    const response = await fetch(editingExpense ? `/api/egresos/${editingExpense.id}` : "/api/egresos", {
      method: editingExpense ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      const result = await response.json().catch(() => null);
      setError(result?.error || "No se pudo guardar el egreso.");
      return;
    }
    setEditingExpense(null);
    formElement.reset();
    await load();
  }

  async function removeExpense(id: string) {
    if (!confirm("¿Eliminar este egreso?")) return;
    const response = await fetch(`/api/egresos/${id}`, { method: "DELETE" });
    if (!response.ok) {
      setError("No se pudo eliminar el egreso.");
      return;
    }
    await load();
  }

  async function removeEvent(id: string) {
    if (!confirm("¿Eliminar este evento?")) return;
    const response = await fetch(`/api/events/${id}`, { method: "DELETE" });
    if (!response.ok) {
      setError("No se pudo eliminar el evento de recaudación.");
      return;
    }
    await load();
  }

  const canWrite = user?.role === "ADMIN" || user?.isTreasurer;
  const totalIncome = events.reduce((sum, item) => sum + item.amount, 0);
  const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);
  const balance = totalIncome - totalExpenses;

  return (
    <>
      <div className="mb-5">
        <h1 className="mb-4 text-2xl font-bold">Tesorería</h1>
        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-xl bg-green-700 px-4 py-3 text-white">
            <span className="block text-xs">Total recaudado (ingresos)</span>
            <b className="text-xl">{formatQuetzales(totalIncome)}</b>
          </div>
          <div className="rounded-xl bg-rose-700 px-4 py-3 text-white">
            <span className="block text-xs">Total egresos (salidas)</span>
            <b className="text-xl">{formatQuetzales(totalExpenses)}</b>
          </div>
          <div className={`rounded-xl px-4 py-3 text-white ${balance >= 0 ? "bg-blue-800" : "bg-amber-700"}`}>
            <span className="block text-xs">Balance / saldo disponible</span>
            <b className="text-xl">{formatQuetzales(balance)}</b>
          </div>
        </div>
      </div>

      {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {canWrite && (
        <div className="mb-6 grid gap-4 lg:grid-cols-2">
          <form key={editingEvent?.id ?? "new-event"} onSubmit={submitEvent} className="grid gap-3 rounded-2xl bg-white p-4 shadow-sm">
            <h2 className="text-lg font-bold">{editingEvent ? "Editar evento de recaudación" : "Registrar ingreso"}</h2>
            <input name="title" defaultValue={editingEvent?.title ?? ""} required placeholder="Nombre del evento" className="rounded-lg border px-3 py-3" />
            <label className="text-sm text-slate-600">Fecha del evento
              <input name="eventDate" type="date" defaultValue={editingEvent?.eventDate.slice(0, 10) ?? ""} required className="mt-1 block w-full rounded-lg border px-3 py-3" />
            </label>
            <input name="amount" type="number" min="0.01" step="0.01" defaultValue={editingEvent?.amount ?? ""} required placeholder="Monto en Q" className="rounded-lg border px-3 py-3" />
            <input name="description" defaultValue={editingEvent?.description ?? ""} placeholder="Descripción opcional" className="rounded-lg border px-3 py-3" />
            <div className="flex gap-2">
              <button className="rounded-lg bg-blue-700 px-5 py-3 font-bold text-white">{editingEvent ? "Guardar cambios" : "Registrar ingreso"}</button>
              {editingEvent && <button type="button" onClick={() => setEditingEvent(null)} className="rounded-lg border px-5 py-3">Cancelar</button>}
            </div>
          </form>

          <form key={editingExpense?.id ?? "new-expense"} onSubmit={submitExpense} className="grid gap-3 rounded-2xl bg-white p-4 shadow-sm">
            <h2 className="text-lg font-bold">{editingExpense ? "Editar egreso" : "Registrar egreso"}</h2>
            <input name="expenseTitle" defaultValue={editingExpense?.title ?? ""} required maxLength={200} placeholder="Concepto o título del egreso" className="rounded-lg border px-3 py-3" />
            <textarea name="reason" defaultValue={editingExpense?.reason ?? ""} required maxLength={5000} rows={3} placeholder="Motivo o justificación de la salida de dinero" className="rounded-lg border px-3 py-3" />
            <label className="text-sm text-slate-600">Fecha del egreso
              <input name="expenseDate" type="date" defaultValue={editingExpense?.expenseDate.slice(0, 10) ?? ""} required className="mt-1 block w-full rounded-lg border px-3 py-3" />
            </label>
            <input name="expenseAmount" type="number" min="0.01" step="0.01" defaultValue={editingExpense?.amount ?? ""} required placeholder="Monto en Quetzales (Q)" className="rounded-lg border px-3 py-3" />
            <div className="flex gap-2">
              <button className="rounded-lg bg-rose-700 px-5 py-3 font-bold text-white">{editingExpense ? "Guardar cambios" : "Registrar egreso"}</button>
              {editingExpense && <button type="button" onClick={() => setEditingExpense(null)} className="rounded-lg border px-5 py-3">Cancelar</button>}
            </div>
          </form>
        </div>
      )}

      <section className="mb-6 overflow-hidden rounded-2xl bg-white shadow-sm">
        <h2 className="border-b bg-slate-50 p-4 text-lg font-bold">Eventos de recaudación</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b text-slate-500"><tr><th className="p-4">Evento</th><th className="p-4">Fecha</th><th className="p-4">Monto</th><th className="p-4">Registró</th>{canWrite && <th className="p-4">Acciones</th>}</tr></thead>
            <tbody>
              {events.map((item) => (
                <tr key={item.id} className="border-b last:border-0">
                  <td className="p-4"><b>{item.title}</b>{item.description && <p className="text-xs text-slate-500">{item.description}</p>}</td>
                  <td className="whitespace-nowrap p-4">{new Date(item.eventDate).toLocaleDateString("es-GT")}</td>
                  <td className="p-4 font-bold">{formatQuetzales(item.amount)}</td>
                  <td className="p-4">{item.createdBy.name}</td>
                  {canWrite && <td className="p-4"><div className="flex gap-2"><button onClick={() => setEditingEvent(item)} aria-label="Editar evento" className="rounded-lg bg-slate-100 p-2"><Pencil size={16} /></button><button onClick={() => void removeEvent(item.id)} aria-label="Eliminar evento" className="rounded-lg bg-red-50 p-2 text-red-600"><Trash2 size={16} /></button></div></td>}
                </tr>
              ))}
              {events.length === 0 && <tr><td colSpan={canWrite ? 5 : 4} className="p-6 text-center text-slate-500">Aún no hay ingresos registrados.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl bg-white shadow-sm">
        <h2 className="border-b bg-slate-50 p-4 text-lg font-bold">Historial de egresos</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b text-slate-500"><tr><th className="p-4">Concepto y motivo</th><th className="p-4">Fecha</th><th className="p-4">Monto</th><th className="p-4">Reportó</th>{canWrite && <th className="p-4">Acciones</th>}</tr></thead>
            <tbody>
              {expenses.map((item) => (
                <tr key={item.id} className="border-b last:border-0">
                  <td className="max-w-md p-4"><b>{item.title}</b><p className="whitespace-pre-wrap text-xs text-slate-600">{item.reason}</p></td>
                  <td className="whitespace-nowrap p-4">{new Date(item.expenseDate).toLocaleDateString("es-GT")}</td>
                  <td className="whitespace-nowrap p-4 font-bold text-rose-700">{formatQuetzales(item.amount)}</td>
                  <td className="p-4">{item.createdBy.name}<p className="text-xs text-slate-500">@{item.createdBy.username}</p></td>
                  {canWrite && <td className="p-4"><div className="flex gap-2"><button onClick={() => setEditingExpense(item)} aria-label="Editar egreso" className="rounded-lg bg-slate-100 p-2"><Pencil size={16} /></button><button onClick={() => void removeExpense(item.id)} aria-label="Eliminar egreso" className="rounded-lg bg-red-50 p-2 text-red-600"><Trash2 size={16} /></button></div></td>}
                </tr>
              ))}
              {expenses.length === 0 && <tr><td colSpan={canWrite ? 5 : 4} className="p-6 text-center text-slate-500">Aún no hay egresos registrados.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
