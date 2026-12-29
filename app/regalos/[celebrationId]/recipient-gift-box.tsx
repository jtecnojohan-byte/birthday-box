"use client";

import { SignedIn, SignedOut, SignInButton } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import Link from "next/link";

type Gift = {
  id: string;
  displayTitle: string;
  guestName: string;
  message: string;
  link: string | null;
};

type Celebration = { title: string; revealAt: string; timezone: string };

function RecipientBox({ celebrationId }: { celebrationId: string }) {
  const [celebration, setCelebration] = useState<Celebration | null>(null);
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch(`/api/recipient/gifts?celebrationId=${encodeURIComponent(celebrationId)}`, { cache: "no-store" })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "No se pudo abrir la caja.");
        if (active) {
          setCelebration(data.celebration);
          setGifts(data.gifts || []);
        }
      })
      .catch(cause => {
        if (active) setError(cause instanceof Error ? cause.message : "Error inesperado.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [celebrationId]);

  if (loading) return <p>Comprobando tu acceso y preparando la sorpresa…</p>;
  if (error) return <div><h2>Esta caja sigue protegida 🔐</h2><p role="alert">{error}</p><p>Comprueba que hayas iniciado sesión con el correo verificado que recibió la invitación.</p></div>;
  if (!celebration) return <p>No encontramos esta caja.</p>;

  return (
    <>
      <p className="small">BIRTHDAY BOX · TU MOMENTO ESPECIAL</p>
      <h1>{celebration.title}</h1>
      <h2>¡La caja está abierta! 🎉</h2>
      {gifts.length === 0 ? <p>Todavía no hay regalos aprobados para mostrar.</p> : gifts.map(gift => (
        <article key={gift.id} className="card" style={{ marginTop: 16 }}>
          <h2>{gift.displayTitle || "Un regalo especial"}</h2>
          <p>De: {gift.guestName}</p>
          {gift.message && <p>{gift.message}</p>}
          {gift.link && <p><a href={gift.link} target="_blank" rel="noopener noreferrer">Abrir regalo</a></p>}
        </article>
      ))}
    </>
  );
}

export default function RecipientGiftBox({ celebrationId }: { celebrationId: string }) {
  return (
    <main className="wrap">
      <section className="card">
        <p><Link href="/">← Birthday Box</Link></p>
        <SignedOut>
          <h1>Esta sorpresa tiene destinatario 🎁</h1>
          <p>Inicia sesión con una cuenta que tenga verificado el correo registrado para esta celebración.</p>
          <SignInButton mode="modal"><button type="button">Iniciar sesión</button></SignInButton>
        </SignedOut>
        <SignedIn><RecipientBox celebrationId={celebrationId} /></SignedIn>
      </section>
    </main>
  );
}
