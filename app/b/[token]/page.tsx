import { notFound } from "next/navigation";
import GiftBox from "./gift-box";

export default async function InvitationPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[A-Za-z0-9_-]{40,100}$/.test(token)) notFound();
  return <GiftBox token={token} />;
}
