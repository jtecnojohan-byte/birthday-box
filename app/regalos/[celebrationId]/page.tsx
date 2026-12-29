import { notFound } from "next/navigation";
import RecipientGiftBox from "./recipient-gift-box";

export default async function RecipientGiftsPage({ params }: { params: Promise<{ celebrationId: string }> }) {
  const { celebrationId } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(celebrationId)) notFound();
  return <RecipientGiftBox celebrationId={celebrationId} />;
}
