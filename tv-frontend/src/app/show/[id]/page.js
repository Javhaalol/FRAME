import { redirect } from "next/navigation";

export default async function ShowPage({ params }) {
  const { id } = await params;
  redirect(`/movie/${encodeURIComponent(id)}`);
}
