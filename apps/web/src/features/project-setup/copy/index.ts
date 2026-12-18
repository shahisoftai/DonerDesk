import type { Locale } from "../../i18n/domain/locales.ts";
import { ar } from "./ar.ts";
import { en } from "./en.ts";
import { es } from "./es.ts";
import { fr } from "./fr.ts";
import { ur } from "./ur.ts";
import type { SetupCopy } from "./types.ts";

export type { AreaKey, Guidance, ProblemCode, FieldKey, SetupCopy, IndicatorFieldKey, DocumentKindKey, LeftOutReasonKey } from "./types.ts";

/** Every language's wording for the wizard. English is the source and the fallback; every language has its own. */
export const SETUP_COPY_BY_LOCALE: Readonly<Partial<Record<Locale, SetupCopy>>> = { en, fr, es, ar, ur };
export const copyFor = (locale: Locale): SetupCopy => SETUP_COPY_BY_LOCALE[locale] ?? en;
