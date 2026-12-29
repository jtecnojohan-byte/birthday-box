"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

type Celebration = { title: string; revealAt: string; timezone: string; isRevealed: boolean };
type Gift = { id: string; guestName: string; message: string; link: string | null; createdAt: string };

export default function GiftBox({ token }: { token: string }) {
  const [celebration, setCelebration] = useState<Celebration | null>(null);
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [guestName, setGuestName] = useState("");
  const [message, setMessage] = useState("");
  const [link, setLink] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(Date.now());

  const load = useCallback(async () => {
    try {
      const response = await fetch(`/api/invitations/${token}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No encontramos esta invitación.");
      setCelebration(data.celebration);
      if (data.celebration.isRevealed) {
        const giftResponse = await fetch(`/api/gifts?token=${encodeURIComponent(token)}`, { cache: "no-store" });
        const giftData = await giftResponse.json();
        if (giftResponse.ok) setGifts(giftData.gifts || []);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo cargar la invitación.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, []);
  useEffect(() => {
    if (celebration && !celebration.isRevealed && now >= new Date(celebration.revealAt).getTime()) {
      void load();
    }
  }, [now, celebration, load]);

  async function submitGift(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/gifts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ celebrationToken: token, guestName, message, link }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo enviar el regalo.");
      setGuestName("");
      setMessage("");
      setLink("");
      setNotice("¡Tu regalo fue enviado! Quedará guardado hasta la apertura.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Ocurrió un error inesperado.");
    }
  }

  if (loading) return <main className="wrap"><section className="card"><p>Cargando invitación…</p></section></main>;
  if (!celebration) return <main className="wrap"><section className="card"><h1>Invitación no disponible</h1><p>{error || "Este enlace no existe o ya no está disponible."}</p></section></main>;

  const remaining = Math.max(0, new Date(celebration.revealAt).getTime() - now);
  const dateLabel = new Intl.DateTimeFormat(undefined, {
    dateStyle: "full", timeStyle: "short", timeZone: celebration.timezone,
  }).format(new Date(celebration.revealAt));

  return (
    <main className="wrap">
      <section className="card">
        <p className="small">BIRTHDAY BOX · UN REGALO, MIL EMOCIONES</p>
        <h1>{celebration.title}</h1>
        <p>{celebration.isRevealed ? "¡Llegó el momento! La caja está abierta." : "Una sorpresa está esperando su momento especial."}</p>
        <p>Se abrirá: {dateLabel}</p>
        {!celebration.isRevealed ? (
          <>
            <h2>La caja sigue cerrada 🎁</h2>
            <p>Tiempo restante: {Math.floor(remaining / 86400000)} días, {Math.floor((remaining % 86400000) / 3600000)} horas, {Math.floor((remaining % 3600000) / 60000)} minutos y {Math.floor((remaining % 60000) / 1000)} segundos.</p>
            <h2>Envía tu regalo</h2>
            <form onSubmit={submitGift}>
              <label htmlFor="guest-name">Tu nombre</label>
              <input id="guest-name" value={guestName} onChange={event => setGuestName(event.target.value)} maxLength={80} required />
              <label htmlFor="gift-message">Tu mensaje</label>
              <textarea id="gift-message" value={message} onChange={event => setMessage(event.target.value)} maxLength={3000} rows={5} placeholder="Escribe algo bonito…" />
              <label htmlFor="gift-link">Un enlace (opcional)</label>
              <input id="gift-link" type="url" value={link} onChange={event => setLink(event.target.value)} placeholder="https://…" />
              <button type="submit">Enviar regalo</button>
            </form>
            {notice && <p role="status">{notice}</p>}
          </>
        ) : (
          <>
            <h2>¡La caja está abierta! 🎉</h2>
            {gifts.length === 0 ? <p>Los regalos aprobados aparecerán aquí. ¡Gracias por ser parte de esta celebración!</p> : gifts.map(gift => (
              <article key={gift.id} className="card" style={{ marginTop: 16 }}>
                <h2>Un regalo de {gift.guestName}</h2>
                {gift.message && <p>{gift.message}</p>}
                {gift.link && <p><a href={gift.link} target="_blank" rel="noopener noreferrer">Abrir regalo</a></p>}
              </article>
            ))}
          </>
        )}
        {error && <p role="alert">{error}</p>}
      </section>
    </main>
  );
}
