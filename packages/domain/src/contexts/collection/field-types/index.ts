import type { FormFieldType } from "../form-model.js";
import { CAPTURE_FIELD_TYPES } from "./capture.js";
import { CHOICE_FIELD_TYPES } from "./choice.js";
import type { FieldTypeDef } from "./contract.js";
import { NESTED_FIELD_TYPES } from "./nested.js";
import { PERIOD_FIELD_TYPES } from "./period.js";
import { SYSTEM_FIELD_TYPES } from "./system.js";
import { REFERENCE_FIELD_TYPES } from "./reference.js";
import { SIMPLE_FIELD_TYPES } from "./simple.js";
import { STRUCTURE_FIELD_TYPES } from "./structure.js";

/** The one table of field types. Typed over every `FormFieldType`, so a type without a row does not compile. */
export const FIELD_TYPE_DEFS: Readonly<Record<FormFieldType, FieldTypeDef>> = {
  ...SIMPLE_FIELD_TYPES, ...CHOICE_FIELD_TYPES, ...NESTED_FIELD_TYPES, ...STRUCTURE_FIELD_TYPES, ...REFERENCE_FIELD_TYPES, ...CAPTURE_FIELD_TYPES, ...PERIOD_FIELD_TYPES, ...SYSTEM_FIELD_TYPES,
};

export type { FieldTypeDef, FieldCtx, DefinitionCtx, FieldOutcome } from "./contract.js";
