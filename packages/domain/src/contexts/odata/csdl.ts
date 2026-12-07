import { ODATA_SETS, ODATA_SET_NAMES, type ODataSetDef } from "./sets.js";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const ODATA_NAMESPACE = "DonorDesk";

function entityType(def: ODataSetDef): string {
  const keys = def.props.filter((p) => p.key).map((p) => `<PropertyRef Name="${p.name}"/>`).join("");
  const props = def.props.map((p) => `<Property Name="${p.name}" Type="${p.type}" Nullable="${p.key ? "false" : "true"}"/>`).join("");
  return `<EntityType Name="${esc(def.entity)}"><Key>${keys}</Key>${props}</EntityType>`;
}

/** The OData v4 metadata document ($metadata), which tools read first to learn the tables and their columns. */
export function metadataXml(): string {
  const sets = ODATA_SET_NAMES.map((n) => ODATA_SETS[n] as ODataSetDef);
  return `<?xml version="1.0" encoding="utf-8"?>\n<edmx:Edmx Version="4.0" xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx"><edmx:DataServices>` +
    `<Schema Namespace="${ODATA_NAMESPACE}" xmlns="http://docs.oasis-open.org/odata/ns/edm">${sets.map(entityType).join("")}` +
    `<EntityContainer Name="Container">${sets.map((d) => `<EntitySet Name="${d.name}" EntityType="${ODATA_NAMESPACE}.${d.entity}"/>`).join("")}</EntityContainer></Schema></edmx:DataServices></edmx:Edmx>\n`;
}

/** The service document: the list of tables a tool may open. */
export function serviceDocument(base: string) {
  return { "@odata.context": `${base}/$metadata`, value: ODATA_SET_NAMES.map((n) => ({ name: n, kind: "EntitySet", url: n })) };
}
