import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import OrganizerDashboard from "./organizer-dashboard";

export default function OrganizerPanelPage() {
  return (
    <main className="wrap">
      <section className="card">
        <p><Link href="/">← Inicio</Link></p>
        <p className="small">BIRTHDAY BOX · CENTRO DE ORGANIZACIÓN</p>
        <h1>Tu panel</h1>
        <SignedOut>
          <p>Inicia sesión para administrar tus celebraciones.</p>
          <p><Link href="/sign-in">Iniciar sesión</Link></p>
        </SignedOut>
        <SignedIn>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
            <p>Administra tus cajas sin acceder al contenido privado de los invitados.</p>
            <UserButton />
          </div>
          <OrganizerDashboard />
        </SignedIn>
      </section>
    </main>
  );
}
