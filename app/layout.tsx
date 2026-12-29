import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
export const metadata:Metadata={title:"Birthday Box — Un regalo, mil emociones",description:"Una caja llena de mensajes y regalos para abrir en un día especial."};
export default function RootLayout({children}:{children:React.ReactNode}){return <ClerkProvider><html lang="es"><body>{children}</body></html></ClerkProvider>;}
