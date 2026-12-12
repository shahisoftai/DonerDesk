import type { FastifyReply, FastifyRequest } from "fastify";
import { DomainError } from "@donordesk/domain";

/**
 * An outside implementing partner (a user flagged `external`) is not a member of the organisation. They reach the projects
 * they were given (project membership, enforced by `project-boundary`) and, within those, only the routes below: read the
 * project and its framework, report activities, upload evidence, enter indicator values. Everything else — the user
 * directory, billing, funding, exports, audit, comments, report editing, other projects — is refused, so a route added
 * tomorrow is closed to partners until someone lists it here.
 */
export const EXTERNAL_ALLOWED: ReadonlyArray<{ method: string; route: RegExp }> = [
  // A partner keeps their own profile and picture like anyone else (never a colleague's).
  { method: "GET", route: /^\/v1\/me\/(profile|avatar)$/ },
  { method: "PUT", route: /^\/v1\/me\/(profile|avatar)$/ },
  { method: "DELETE", route: /^\/v1\/me\/avatar$/ },
  // Phase 56: a partner reads its project's places, sets where its own records happened and adds sites inside the project's areas (the handlers enforce it).
  { method: "GET", route: /^\/v1\/projects\/[^/]+\/places$/ },
  // Phase 57: place-first entry inside the project's areas (the handler refuses a place outside them).
  { method: "GET", route: /^\/v1\/projects\/[^/]+\/entry-places$/ },
  { method: "GET", route: /^\/v1\/projects\/[^/]+\/places\/[^/]+\/agenda$/ },
  { method: "GET", route: /^\/v1\/projects\/[^/]+\/place-sheet$/ },
  { method: "POST", route: /^\/v1\/projects\/[^/]+\/place-cells$/ },
  { method: "GET", route: /^\/v1\/projects\/[^/]+\/record-places\/[^/]+\/[^/]+$/ },
  { method: "PUT", route: /^\/v1\/projects\/[^/]+\/record-places\/[^/]+\/[^/]+$/ },
  { method: "POST", route: /^\/v1\/projects\/[^/]+\/places\/inline$/ },
  // Phase 54: a partner may add data to a dataset of their project (a new month); the upload waits for a manager's acceptance.
  { method: "POST", route: /^\/v1\/datasets\/uploads(\/check|\/problems)?$/ },
  { method: "POST", route: /^\/v1\/datasets\/[^/]+\/versions$/ },
  // Phase 72: a partner reads a list, chooses from it and adds entries only when the list has a rule naming "outside partners" (the handlers enforce it).
  { method: "GET", route: /^\/v1\/lists(\/[^/]+(\/entries)?)?$/ },
  { method: "POST", route: /^\/v1\/lists\/[^/]+\/(entries|choices)$/ },
  { method: "GET", route: /^\/v1\/list-entries\/[^/]+$/ },
  { method: "GET", route: /^\/v1\/projects$/ },
  { method: "GET", route: /^\/v1\/projects\/[^/]+$/ },
  { method: "GET", route: /^\/v1\/projects\/[^/]+\/(logframe|activities|reporting-periods)$/ },
  { method: "GET", route: /^\/v1\/organization$/ },
  { method: "GET", route: /^\/v1\/(notifications|me\/week|legal\/consent)$/ },
  { method: "POST", route: /^\/v1\/(legal\/consent|notifications\/[^/]+\/read)$/ },
  { method: "POST", route: /^\/v1\/activities$/ },
  { method: "GET", route: /^\/v1\/activities\/[^/]+$/ },
  { method: "POST", route: /^\/v1\/evidence\/upload$/ },
  { method: "GET", route: /^\/v1\/evidence\/[^/]+$/ },
  { method: "GET", route: /^\/v1\/files\/[^/]+$/ },
  { method: "GET", route: /^\/v1\/reporting-periods\/[^/]+\/indicators$/ },
  { method: "POST", route: /^\/v1\/indicator-updates(\/bulk|\/quick)?$/ },
  { method: "POST", route: /^\/v1\/reporting-periods\/[^/]+\/indicator-updates\/submit-all$/ },
];

export function isExternalAllowed(method: string, path: string): boolean {
  const m = method === "HEAD" ? "GET" : method;
  return EXTERNAL_ALLOWED.some((rule) => rule.method === m && rule.route.test(path));
}

export async function externalAccessMiddleware(req: FastifyRequest, _reply: FastifyReply) {
  if (!req.tenant.external) return;
  const path = req.url.split("?", 1)[0] ?? req.url;
  if (!isExternalAllowed(req.method, path)) {
    throw DomainError.forbidden("Your account is for the projects you were given. This page is not part of it.");
  }
  // A file is reachable only when it belongs to one of the person's projects (the by-id routes are checked by project-boundary).
  const file = /^\/v1\/files\/([^/]+)$/.exec(path);
  if (file) {
    const prisma = req.container.prisma;
    const key = decodeURIComponent(file[1] as string);
    const evidence = await prisma.evidenceFile.findFirst({ where: { OR: [{ storageKey: key }, { fileUrl: { endsWith: `/${file[1]}` } }] }, select: { projectId: true } });
    const allowed = evidence
      ? await prisma.projectMember.findFirst({ where: { tenantId: req.tenant.tenantId.toString(), projectId: evidence.projectId, userId: req.tenant.userId, status: "ACTIVE" }, select: { id: true } })
      : null;
    if (!allowed) throw DomainError.notFound("File", key);
  }
}
