import { RoomClient } from "@/components/RoomClient";

type Props = { params: Promise<{ slug: string }> };

export default async function RoomPage({ params }: Props) {
  const { slug } = await params;
  return <RoomClient slug={slug} />;
}
