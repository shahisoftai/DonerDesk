import type { FormFieldType } from "@donordesk/domain/contexts/collection/index.js";
import type { FieldView } from "../field-types";
import { CalculatedFieldView } from "./calculated-field";
import { GridFieldView } from "./grid-field";
import { MultiSelectFieldView } from "./multi-select-field";
import { ReferenceFieldView } from "./reference-field";
import { RepeatFieldView } from "./repeat-field";
import { SignatureFieldView } from "./signature-field";
import { BarcodeFieldView, GpsCaptureView, LookedUpFieldView } from "./capture-fields";
import { AudioFieldView, FortnightFieldView, MonthFieldView, SystemFieldView, UserFieldView, WeekFieldView } from "./system-fields";
import { DateFieldView, FileFieldView, NumberFieldView, PlaceFieldView, SelectFieldView, TextFieldView, YesNoFieldView } from "./simple-fields";

/**
 * The one table of question views, typed over every field type so a type without a view does not compile. A heading or a note takes no
 * answer and has no view here: the filler draws those itself.
 */
export const FIELD_VIEWS: Readonly<Record<FormFieldType, FieldView | null>> = {
  NUMBER: NumberFieldView, TEXT: TextFieldView, DATE: DateFieldView, SELECT: SelectFieldView, YES_NO: YesNoFieldView, PLACE: PlaceFieldView, GPS: GpsCaptureView, FILE: FileFieldView,
  MULTI_SELECT: MultiSelectFieldView, SIGNATURE: SignatureFieldView, REPEAT: RepeatFieldView, GRID: GridFieldView, CALCULATED: CalculatedFieldView,
  REFERENCE: ReferenceFieldView, MULTI_REFERENCE: ReferenceFieldView, LOOKED_UP: LookedUpFieldView, BARCODE: BarcodeFieldView,
  AUDIO: AudioFieldView, WEEK: WeekFieldView, FORTNIGHT: FortnightFieldView, MONTH: MonthFieldView, USER: UserFieldView, SERIAL_NUMBER: SystemFieldView, METADATA: SystemFieldView,
  SECTION: null, NOTE: null,
};
