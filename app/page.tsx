import { redirect } from "next/navigation";

export default async function Home({ searchParams }: { searchParams: Promise<{ edition?: string }> }) {
  const { edition } = await searchParams;
  redirect(edition ? `/catalogue.html?edition=${encodeURIComponent(edition)}` : "/catalogue.html");
}
