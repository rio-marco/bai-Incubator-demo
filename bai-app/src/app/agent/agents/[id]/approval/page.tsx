import { redirect } from "next/navigation";

export default function Page({ params }: { params: { id: string } }) {
  redirect(`/agent/my-agents/${encodeURIComponent(params.id)}`);
}
