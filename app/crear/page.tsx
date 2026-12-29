import {SignInButton,SignedIn,SignedOut,UserButton} from "@clerk/nextjs";
import Link from "next/link";
export default function CreatePage(){return <main className="wrap"><section className="card"><p><Link href="/">← Inicio</Link></p><h1>Tu celebración</h1><SignedOut><p>Inicia sesión para crear y administrar tu caja.</p><SignInButton mode="modal"><button>Entrar con Google o correo</button></SignInButton></SignedOut><SignedIn><UserButton/><p>La creación de celebraciones estará disponible en el siguiente incremento del MVP.</p></SignedIn></section></main>;}
