import Link from "next/link";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";

export default function Home() {
  return (
    <main className="wrap">
      <section className="card">
        <p>UNA CAJA LLENA DE SORPRESAS</p>
        <h1>Birthday Box</h1>
        <h2>Un regalo, mil emociones.</h2>
        <p>Reúne mensajes, enlaces, fotografías, dibujos y archivos de las personas que más quieres. Todos los regalos se revelan en la fecha especial.</p>
        <SignedOut>
          <p><Link href="/sign-up">Crear mi cuenta</Link></p>
          <p><Link href="/sign-in">Ya tengo una cuenta</Link></p>
        </SignedOut>
        <SignedIn>
          <UserButton />
          <p><Link href="/crear">Crear una celebración</Link></p>
          <p><Link href="/cuenta">Mi cuenta</Link></p>
        </SignedIn>
        <p className="small">Tus regalos permanecen privados hasta el momento de la revelación.</p>
      </section>
    </main>
  );
}
