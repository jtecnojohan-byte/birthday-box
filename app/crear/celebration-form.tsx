"use client";

import { useEffect, useState, type FormEvent } from "react";

type Detection = { timezone: string; locale: string; hourCycle: "h11" | "h12" | "h23" | "h24" };

export default function CelebrationForm() {
  const [detection, setDetection] = useState<Detection | null>(null);
  const [title, setTitle] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [revealAt, setRevealAt] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [invitationUrl, setInvitationUrl] = useState("");

  useEffect(() => {
    const resolved = new Intl.DateTimeFormat().resolvedOptions();
    const hourCycle = resolved.hourCycle ?? "h23";
    setDetection({
      timezone: resolved.timeZone || "UTC",
      locale: resolved.locale || navigator.language || "en",
      hourCycle,
    });
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setInvitationUrl("");
    if (!detection) {
      setError("Aún estamos detectando la configuración regional. Inténtalo de nuevo.");
      return;
    }
    const localDate = new Date(revealAt);
    if (!Number.isFinite(localDate.getTime())) {
      setError("Selecciona una fecha y hora válidas.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/celebrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          recipientEmail: recipientEmail.trim(),
          revealAt: localDate.toISOString(),
          timezone: detection.timezone,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo crear la celebración.");
      setInvitationUrl(data.invitationUrl);
      setTitle("");
      setRecipientEmail("");
      setRevealAt("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Ocurrió un error inesperado.");
    } finally {
      setBusy(false);
    }
  }

  const hourLabel = detection?.hourCycle === "h11" || detection?.hourCycle === "h12" ? "12 horas" : "24 horas";

  return (
    <div>
      <h2>Crear una celebración</h2>
      <p>Configura cuándo se podrán abrir los regalos y quién podrá recibirlos.</p>
      <form onSubmit={handleSubmit}>
        <label htmlFor="celebration-title">Nombre de la celebración</label>
        <input id="celebration-title" value={title} onChange={(event) => setTitle(event.target.value)} minLength={2} maxLength={100} required placeholder="Mi cumpleaños" />
        <label htmlFor="recipient-email">Correo del cumpleañero</label>
        <input id="recipient-email" type="email" autoComplete="email" value={recipientEmail} onChange={event => setRecipientEmail(event.target.value)} maxLength={254} required placeholder="cumpleanero@ejemplo.com" />
        <p className="small">La caja solo podrá abrirse desde una cuenta que tenga este correo verificado en Clerk. Asegúrate de escribirlo correctamente.</p>
        <label htmlFor="reveal-at">Fecha y hora de apertura</label>
        <input id="reveal-at" type="datetime-local" value={revealAt} onChange={(event) => setRevealAt(event.target.value)} required />
        <p aria-live="polite">
          {detection
            ? `Detectado: ${detection.timezone} · formato de ${hourLabel} · ${detection.locale}`
            : "Detectando zona horaria y formato regional…"}
        </p>
        <button type="submit" disabled={busy || !detection}>{busy ? "Creando…" : "Crear celebración"}</button>
      </form>
      {error && <p role="alert">{error}</p>}
      {invitationUrl && (
        <div>
          <p>¡Celebración creada! Comparte este enlace con tus invitados:</p>
          <a href={invitationUrl}>{invitationUrl}</a>
          <button type="button" onClick={() => navigator.clipboard.writeText(invitationUrl)}>Copiar invitación</button>
        </div>
      )}
    </div>
  );
}
