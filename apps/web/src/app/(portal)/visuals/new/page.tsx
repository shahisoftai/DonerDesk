import { requireSession } from "@/lib/server/auth-context";
import { gatewayRequest } from "@/lib/server/api-gateway";
import { ProjectsResponseSchema } from "@/lib/server/schemas";
import { NewVisualForm } from "@/features/canvas/presentation/NewVisualForm";

import { Tx } from "@/components/i18n/Tx";
export const dynamic = "force-dynamic";

export default async function NewVisualPage() {
  const ctx = await requireSession();
  const projects = await gatewayRequest("/v1/projects", ProjectsResponseSchema, ctx.token);
  return (
    <div className="page-stack animate-fade-in">
      <p className="text-xs"><a className="hover:underline" href="/visuals"><Tx s="Dashboards and infographics" /></a></p>
      <h1 className="page-title"><Tx s="New dashboard or infographic" /></h1>
      <NewVisualForm canShare={ctx.capabilities.has("project.edit")} projects={(projects.ok ? projects.value.items : []).map((p) => ({ id: p.id, name: p.title }))} />
    </div>
  );
}
