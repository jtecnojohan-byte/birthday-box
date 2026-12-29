import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <main className="wrap">
      <section className="card">
        <p><a href="/">← Birthday Box</a></p>
        <h1>Qué bueno verte</h1>
        <p>Entra para organizar tu celebración y cuidar tus regalos.</p>
        <SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" />
      </section>
    </main>
  );
}
