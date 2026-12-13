import ProjectEditor from "@/components/admin/ProjectEditor";

type PageProps = { searchParams: Promise<{ id?: string | string[] }> };

export default async function ProjectEditorPage({ searchParams }: PageProps) {
  const { id } = await searchParams;
  return <ProjectEditor id={typeof id === "string" ? id : undefined} />;
}
