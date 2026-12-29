import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import CelebrationForm from "./celebration-form";

export default function CreatePage() {
  return (
    <main className="wrap">
      <section className="card">
        <p><Link href="/">← Inicio</Link></p>
        <h1>Tu celebración</h1>
        <SignedOut>
          <p>Inicia sesión o crea una cuenta para organizar tu caja.</p>
          <p><Link href="/sign-in">Iniciar sesión</Link></p>
          <p><Link href="/sign-up">Crear cuenta</Link></p>
        </SignedOut>
        <SignedIn>
          <UserButton />
          <CelebrationForm />
          <p><Link href="/panel">Abrir panel del organizador →</Link></p>
          <p><Link href="/cuenta">Administrar mi cuenta</Link></p>
        </SignedIn>
      </section>
    </main>
  );
}
