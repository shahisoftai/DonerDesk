// Stand-ins for the server actions the map screens gained after the harness was written (flows, context layers, analysis, canvas, facility types,
// record-by-place). Each answers "nothing to show"; the checks that need a real answer set it on window.__h.
const empty = { ok: true as const, value: undefined as unknown };
export async function addPlaceFlowAction() { return empty; }
export async function removePlaceFlowAction() { return empty; }
export async function getMapContextAction() { return { ok: true as const, value: { available: [], enabled: [], imagery: null, canEdit: false } as unknown }; }
export async function saveMapContextAction() { return empty; }
export async function createCanvasAction() { return empty; }
export async function populationWithinAction() { return empty; }
export async function recordIndicatorsByPlaceAction() { return empty; }
export async function getFacilityTypesAction() { return { ok: true as const, value: { types: [], suggested: {}, canEdit: false } }; }
