"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Celebration = { id: string; title: string; revealAt: string; timezone: string; createdAt: string };
type Gift = { id: string; celebrationId: string; displayTitle: string; guestName: string; status: "pending" | "approved" | "rejected"; createdAt: string };
export default function OrganizerDashboard() {
  const [celebrations, setCelebrations] = useState<Celebration[]>([]);
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState("");
  const [draftTitle, setDraftTitle] = useState("");
  const [draftGuestName, setDraftGuestName] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const response = await fetch("/api/owner/celebrations", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo cargar el panel.");
      setCelebrations(data.celebrations || []);
      setGifts(data.gifts || []);
      setSelectedId(current => current || data.celebrations?.[0]?.id || "");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Error inesperado.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const selected = celebrations.find(item => item.id === selectedId);
  const visibleGifts = useMemo(() => gifts.filter(gift => {
    const matchesCelebration = !selectedId || gift.celebrationId === selectedId;
    const matchesFilter = filter === "all" || gift.status === filter;
    const matchesSearch = (gift.displayTitle + " " + gift.guestName).toLowerCase().includes(search.toLowerCase());
    return matchesCelebration && matchesFilter && matchesSearch;
  }), [gifts, selectedId, filter, search]);
  const selectedGifts = useMemo(() => gifts.filter(gift => !selectedId || gift.celebrationId === selectedId), [gifts, selectedId]);
  const selectedStats = useMemo(() => ({
    total: selectedGifts.length,
    pending: selectedGifts.filter(gift => gift.status === "pending").length,
    approved: selectedGifts.filter(gift => gift.status === "approved").length,
    rejected: selectedGifts.filter(gift => gift.status === "rejected").length,
  }), [selectedGifts]);

  async function updateGift(giftId: string, changes: { displayTitle?: string; guestName?: string; status?: Gift["status"] }) {
    setBusyId(giftId);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/owner/gifts/${giftId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo actualizar el regalo.");
      setGifts(current => current.map(gift => gift.id === giftId ? { ...gift, ...data.gift } : gift));
      setEditingId("");
      setNotice("Cambios guardados.");
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Error inesperado.");
    } finally {
      setBusyId("");
    }
  }

  async function deleteGift(giftId: string) {
    if (!window.confirm("¿Eliminar este regalo? Esta acción no se puede deshacer.")) return;
    setBusyId(giftId);
    setError("");
    try {
      const response = await fetch(`/api/owner/gifts/${giftId}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo eliminar el regalo.");
      await load();
      setNotice("Regalo eliminado.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Error inesperado.");
    } finally {
      setBusyId("");
    }
  }

  if (loading) return <p>Cargando tu panel…</p>;

  const metric = (label: string, value: number) => (
    <div style={{ background: "#081426", border: "1px solid #31445e", borderRadius: 14, padding: 16 }}>
      <strong style={{ display: "block", color: "#e8bd68", fontSize: 28 }}>{value}</strong>
      <span className="small">{label}</span>
    </div>
  );

  return (
    <div style={{ marginTop: 24 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(125px,1fr))", gap: 10 }}>
        {metric("Regalos recibidos", selectedStats.total)}
        {metric("Pendientes", selectedStats.pending)}
        {metric("Aprobados", selectedStats.approved)}
        {metric("Rechazados", selectedStats.rejected)}
      </div>

      <div style={{ marginTop: 28, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <h2>Celebraciones y regalos</h2>
        <a href="/crear">+ Crear celebración</a>
      </div>

      {celebrations.length === 0 ? (
        <p>Aún no tienes celebraciones. Crea una para empezar.</p>
      ) : (
        <>
          <label htmlFor="celebration-select">Celebración</label>
          <select id="celebration-select" value={selectedId} onChange={event => setSelectedId(event.target.value)}
            style={{ display: "block", width: "100%", padding: 12, margin: "8px 0 18px", borderRadius: 10, background: "#081426", color: "white" }}>
            {celebrations.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
          {selected && <p>Se abre: {new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short", timeZone: selected.timezone }).format(new Date(selected.revealAt))} · {selected.timezone}</p>}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 10, margin: "18px 0" }}>
            <input aria-label="Buscar regalos" placeholder="Buscar por título o remitente…" value={search} onChange={event => setSearch(event.target.value)} style={{ margin: 0 }} />
            <select aria-label="Filtrar por estado" value={filter} onChange={event => setFilter(event.target.value)}
              style={{ padding: 12, borderRadius: 10, background: "#081426", color: "white" }}>
              <option value="all">Todos los estados</option>
              <option value="pending">Pendientes</option>
              <option value="approved">Aprobados</option>
              <option value="rejected">Rechazados</option>
            </select>
          </div>

          <div style={{ display: "grid", gap: 12 }}>
            {visibleGifts.map(gift => (
              <article key={gift.id} style={{ border: "1px solid #31445e", background: "#0b1a2d", borderRadius: 16, padding: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                  <div style={{ flex: "1 1 220px" }}>
                    {editingId === gift.id ? (
                      <>
                        <label htmlFor={`title-${gift.id}`}>Título visible del regalo</label>
                        <input id={`title-${gift.id}`} value={draftTitle} maxLength={100} onChange={event => setDraftTitle(event.target.value)} />
                        <label htmlFor={`guest-${gift.id}`}>Nombre visible del remitente</label>
                        <input id={`guest-${gift.id}`} value={draftGuestName} maxLength={80} onChange={event => setDraftGuestName(event.target.value)} />
                        <button disabled={busyId === gift.id || !draftTitle.trim() || !draftGuestName.trim()} onClick={() => void updateGift(gift.id, { displayTitle: draftTitle.trim(), guestName: draftGuestName.trim() })}>Guardar cambios</button>
                        <button style={{ marginLeft: 8, background: "#53647b", color: "white" }} onClick={() => setEditingId("")}>Cancelar</button>
                      </>
                    ) : (
                      <>
                        <h3 style={{ color: "#e8bd68", margin: "0 0 6px" }}>{gift.displayTitle}</h3>
                        <p style={{ margin: 0 }}>De: {gift.guestName} · {new Date(gift.createdAt).toLocaleString()}</p>
                        <button style={{ marginTop: 12 }} onClick={() => { setEditingId(gift.id); setDraftTitle(gift.displayTitle); setDraftGuestName(gift.guestName); }}>Editar datos visibles</button>
                      </>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    <span className="small">Estado: {gift.status}</span>
                    <select aria-label="Cambiar estado" value={gift.status} disabled={busyId === gift.id}
                      onChange={event => void updateGift(gift.id, { status: event.target.value as Gift["status"] })}
                      style={{ padding: 10, borderRadius: 10, background: "#081426", color: "white" }}>
                      <option value="pending">Pendiente</option>
                      <option value="approved">Aprobado</option>
                      <option value="rejected">Rechazado</option>
                    </select>
                    <button disabled={busyId === gift.id} style={{ background: "#8f3f42", color: "white" }} onClick={() => void deleteGift(gift.id)}>Eliminar</button>
                  </div>
                </div>
                <p className="small" style={{ marginBottom: 0 }}>Contenido privado: no disponible en el panel del organizador.</p>
              </article>
            ))}
            {visibleGifts.length === 0 && <p>No hay regalos que coincidan con estos filtros.</p>}
          </div>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      <p className="small" style={{ marginTop: 24 }}>Privacidad: este panel recibe únicamente títulos, remitentes, estados y fechas. No solicita ni recibe mensajes, enlaces ni archivos privados.</p>
      <button onClick={() => void load()} style={{ marginTop: 8, background: "#53647b", color: "white" }}>Actualizar panel</button>
    </div>
  );
}
