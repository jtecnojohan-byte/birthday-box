import { UserProfile } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function AccountPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  return (
    <main className="wrap">
      <section className="card">
        <p><a href="/">← Birthday Box</a></p>
        <h1>Mi cuenta</h1>
        <p>Administra tus métodos de acceso, correo y datos de perfil.</p>
        <UserProfile routing="hash" />
      </section>
    </main>
  );
}
