import { redirect } from "next/navigation";

export default async function CreateIndex({
  params,
}: {
  params: Promise<{ slot: string }>;
}) {
  const { slot } = await params;
  redirect(`/create/${slot}/step/1`);
}
