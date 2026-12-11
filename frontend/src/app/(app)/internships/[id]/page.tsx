import { InternshipDetails } from "@/features/internships/InternshipDetails";

export default async function InternshipPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <InternshipDetails id={id} />;
}
