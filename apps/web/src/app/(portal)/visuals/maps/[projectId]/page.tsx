import { ShellTabs } from "@/features/visual-studio/presentation/ShellTabs";
import { MapStudioPanel } from "@/features/visual-studio/presentation/MapStudioPanel";

import { Tx } from "@/components/i18n/Tx";
export const dynamic = "force-dynamic";

/** The map explorer inside the Visual Studio: the same panel the project page draws, under the Studio's tabs. */
export default async function VisualMapStudioPage({ params, searchParams }: { params: Promise<{ projectId: string }>; searchParams: Promise<{ indicator?: string }> }) {
  const { projectId } = await params;
  const { indicator } = await searchParams;
  return (
    <div className="page-stack animate-fade-in">
      {/* The boundary catalogue is asked for with the page, not after its scripts have run (Phase 67). */}
      <link rel="preload" as="fetch" href="/geo/manifest.json" crossOrigin="anonymous" />
      <h1 className="page-title"><Tx s="Visual Studio" /></h1>
      <ShellTabs active="maps" />
      <MapStudioPanel indicatorId={indicator} projectId={projectId} studioHref={`/visuals/charts/${projectId}`} />
    </div>
  );
}
