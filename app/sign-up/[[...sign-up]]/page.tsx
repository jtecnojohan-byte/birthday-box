import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <main className="wrap">
      <section className="card">
        <p><a href="/">← Birthday Box</a></p>
        <h1>Crea tu cuenta</h1>
        <p>Un espacio privado para reunir las sorpresas de tu día especial.</p>
        <SignUp routing="path" path="/sign-up" signInUrl="/sign-in" />
      </section>
    </main>
  );
}
