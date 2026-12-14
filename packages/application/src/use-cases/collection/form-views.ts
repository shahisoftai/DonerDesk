import type { AuthenticatedContext } from "../../context.js";
import { can } from "./assessment-common.js";

/** Reading or keeping saved views takes the right to read collected records (Phase 74.7). */
export const mayReadViews = (ctx: AuthenticatedContext): boolean => can(ctx, "indicator.update") || can(ctx, "indicator.verify");
