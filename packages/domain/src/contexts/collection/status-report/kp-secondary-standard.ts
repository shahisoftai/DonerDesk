/**
 * What a Khyber Pakhtunkhwa secondary care hospital of each category must have, copied from the Health Department's
 * "Minimum Health Services Delivery Package for Secondary Care Hospitals (MHSDP)", November 2019: Table 7 (beds) and Annex 1
 * (staffing). Figures are the document's own, a column per category. They are data, never code: a newer notified standard replaces
 * this file (or a copy of it) and nothing else changes. The tool this was written for says the standards must be the latest approved
 * ones, so the source and year are printed on every report that uses them.
 */
export type SecondaryCategory = "A" | "B" | "C" | "D";
export const SECONDARY_CATEGORIES: readonly SecondaryCategory[] = ["A", "B", "C", "D"];
type ByCategory = readonly [number, number, number, number];

export const KP_SECONDARY_SOURCE = "KP Health Department, Minimum Health Services Delivery Package for Secondary Care Hospitals (MHSDP), November 2019";

export interface BedStandard {
  ward: string;
  /** Matches a recorded ward's name; the first rule that matches decides, so the list is ordered from the most to the least specific. */
  match: RegExp;
  beds: ByCategory;
}

export const KP_BED_STANDARD: readonly BedStandard[] = [
  { ward: "Labour room", match: /labou?r|delivery/i, beds: [10, 5, 5, 2] },
  { ward: "Nursery / paediatric ICU", match: /nurser|neonat|nicu|paed\w* icu|pead\w* icu/i, beds: [10, 5, 0, 0] },
  { ward: "ICU / CCU", match: /\bicu\b|\bccu\b|\bhdu\b|critical|intensive/i, beds: [10, 10, 5, 0] },
  { ward: "Accident and emergency (casualty)", match: /emergenc|casualt|accident|\ba\s*&\s*e\b/i, beds: [10, 10, 5, 4] },
  { ward: "Paediatric surgery", match: /(paed|pead|child)\w*\s*surg/i, beds: [10, 0, 0, 0] },
  { ward: "Neurosurgery", match: /neuro/i, beds: [10, 0, 0, 0] },
  { ward: "Gynaecology and obstetrics", match: /gynae|gynec|gyn\b|obs\b|obstet|maternity/i, beds: [40, 20, 15, 10] },
  { ward: "Paediatrics", match: /paed|pead|child/i, beds: [40, 20, 10, 10] },
  { ward: "Eye", match: /\beye\b|ophthal/i, beds: [30, 20, 10, 0] },
  { ward: "ENT", match: /\bent\b|otolaryn/i, beds: [30, 20, 10, 0] },
  { ward: "Orthopaedics", match: /ortho/i, beds: [20, 10, 10, 0] },
  { ward: "Cardiology", match: /cardio/i, beds: [15, 10, 0, 0] },
  { ward: "Psychiatry", match: /psych/i, beds: [15, 10, 0, 0] },
  { ward: "Chest / TB", match: /chest|\btb\b|pulmon/i, beds: [10, 10, 0, 0] },
  { ward: "Dermatology", match: /dermat|skin/i, beds: [10, 0, 0, 0] },
  { ward: "Surgery", match: /surg/i, beds: [40, 30, 20, 8] },
  { ward: "Medicine", match: /medic/i, beds: [40, 30, 20, 8] },
];

/** The document's printed totals (dialysis and dentistry are units, not beds, and are counted apart). */
export const KP_TOTAL_BEDS: ByCategory = [350, 210, 110, 42];

export type StaffGroup = "Management" | "Specialists" | "Medical officers" | "Nursing" | "Non-medical" | "Paramedical" | "Administrative and support";

export interface StaffStandard {
  group: StaffGroup;
  cadre: string;
  /** Matches a recorded cadre; the first matching standard row takes it, so a more specific cadre is listed before a general one. */
  match: RegExp;
  posts: ByCategory;
}

const s = (group: StaffGroup, cadre: string, match: RegExp, posts: ByCategory): StaffStandard => ({ group, cadre, match, posts });

export const KP_STAFF_STANDARD: readonly StaffStandard[] = [
  s("Management", "Deputy Medical Superintendent", /deput\w*\s+(medical\s+)?superintendent|\bdms\b/i, [3, 3, 2, 2]),
  s("Management", "Medical Superintendent", /medical\s+superintendent|\bms\b/i, [1, 1, 1, 1]),
  s("Specialists", "Physician", /physician|internal\s+medicine|medical\s+specialist/i, [2, 2, 1, 1]),
  s("Specialists", "Surgeon", /(?<!paed\w*\s)(?<!pead\w*\s)(?<!trauma\s)(?<!neuro)surgeon/i, [2, 2, 1, 1]),
  s("Specialists", "Gynaecologist", /gynae|gynec|obstetric/i, [2, 2, 1, 1]),
  s("Specialists", "Paediatrician", /paediatrician|pediatrician|paeds?\s+specialist/i, [2, 2, 1, 1]),
  s("Specialists", "Anaesthetist", /an(a)?esthet/i, [8, 6, 4, 1]),
  s("Specialists", "Ophthalmologist", /ophthalmolog|eye\s+specialist/i, [2, 2, 1, 0]),
  s("Specialists", "ENT specialist", /\bent\b|otolaryn/i, [2, 2, 1, 0]),
  s("Specialists", "Pathologist", /patholog(ist|y\s+specialist)/i, [1, 1, 1, 0]),
  s("Specialists", "Radiologist", /radiologist/i, [2, 2, 2, 1]),
  s("Specialists", "Orthopaedic surgeon", /ortho/i, [2, 2, 1, 0]),
  s("Specialists", "Trauma surgeon", /trauma\s+surgeon/i, [1, 0, 0, 0]),
  s("Specialists", "Forensic expert", /forensic/i, [1, 0, 0, 0]),
  s("Specialists", "Neurosurgeon", /neurosurgeon/i, [1, 0, 0, 0]),
  s("Specialists", "Psychiatrist", /psychiatrist/i, [2, 1, 1, 0]),
  s("Specialists", "Pulmonologist", /pulmonologist|chest\s+specialist/i, [1, 1, 0, 0]),
  s("Specialists", "Dermatologist", /dermatolog/i, [2, 1, 0, 0]),
  s("Specialists", "Gastroenterologist", /gastroenterolog/i, [1, 1, 0, 0]),
  s("Specialists", "Urologist", /urolog/i, [1, 1, 0, 0]),
  s("Specialists", "Paediatric surgeon", /(paed|pead)\w*\s+surgeon/i, [1, 0, 0, 0]),
  s("Specialists", "Dental specialist", /dental\s+specialist/i, [1, 0, 0, 0]),
  s("Specialists", "Cardiologist", /cardiolog(ist)?(?!\s+tech)/i, [2, 1, 0, 0]),
  s("Specialists", "Neurologist", /neurologist/i, [1, 0, 0, 0]),
  s("Medical officers", "Dental surgeon", /dental\s+surgeon|dentist/i, [6, 6, 2, 1]),
  s("Medical officers", "General cadre medical officers", /medical\s+officer|\bmo\b|\bwmo\b|\bsmo\b|\bpmo\b/i, [128, 79, 44, 16]),
  s("Nursing", "Chief Nursing Superintendent", /chief\s+nursing/i, [1, 0, 0, 0]),
  s("Nursing", "Deputy Chief Nursing Superintendent", /deputy\s+chief\s+nursing/i, [1, 1, 0, 0]),
  s("Nursing", "Nursing Superintendent", /nursing\s+superintendent/i, [2, 1, 1, 0]),
  s("Nursing", "Head Nurse", /head\s+nurse|charge\s+nurse\s+head/i, [35, 21, 8, 2]),
  s("Nursing", "Charge Nurse", /nurse|nursing/i, [348, 211, 76, 16]),
  s("Non-medical", "Clinical Psychologist", /psycholog/i, [1, 1, 1, 0]),
  s("Non-medical", "Pharmacist", /pharmacist/i, [7, 4, 2, 1]),
  s("Non-medical", "Speech Therapist", /speech/i, [1, 0, 0, 0]),
  s("Non-medical", "Physiotherapist", /physiotherapist/i, [6, 4, 2, 2]),
  s("Non-medical", "Nutritionist", /nutritionist/i, [2, 1, 0, 0]),
  s("Non-medical", "Health education officer", /health\s+education/i, [1, 1, 0, 0]),
  s("Non-medical", "Epidemiologist", /epidemiolog/i, [1, 0, 0, 0]),
  s("Paramedical", "Clinical Technician (radiology)", /(tech\w*).*radiolog|radiolog\w*\s+tech|x-?ray\s+tech/i, [13, 9, 6, 4]),
  s("Paramedical", "Clinical Technician (dentistry)", /(tech\w*).*dent|dent\w*\s+tech/i, [8, 6, 2, 1]),
  s("Paramedical", "Clinical Technician (blood transfusion)", /blood/i, [7, 4, 3, 2]),
  s("Paramedical", "Clinical Technician (pathology / laboratory)", /patholog\w*\s+tech|lab\w*\s+tech|tech\w*.*(patholog|laborator)/i, [20, 13, 7, 4]),
  s("Paramedical", "Clinical Technician (ophthalmology)", /ophthal\w*\s+tech|tech\w*.*ophthal/i, [5, 3, 2, 1]),
  s("Paramedical", "Optometrist", /optometr/i, [2, 1, 0, 0]),
  s("Paramedical", "Clinical Technician (cardiology)", /cardio\w*\s+tech|tech\w*.*cardio/i, [12, 8, 7, 4]),
  s("Paramedical", "Clinical Technician (surgical)", /surg\w*\s+tech|tech\w*.*surg|ot\s+tech/i, [44, 34, 16, 8]),
  s("Paramedical", "Clinical Technician (anaesthesia)", /an(a)?esth\w*\s+tech|tech\w*.*an(a)?esth/i, [22, 17, 8, 4]),
  s("Paramedical", "Clinical Technician (pharmacy)", /pharm\w*\s+tech|tech\w*.*pharm|dispenser/i, [7, 5, 2, 1]),
  s("Paramedical", "Clinical Technician (MCH)", /\bmch\b.*tech|tech\w*.*\bmch\b|midwi/i, [13, 11, 8, 5]),
  s("Paramedical", "Physiotherapy Technician", /physio\w*\s+tech|tech\w*.*physio/i, [7, 5, 2, 2]),
  s("Paramedical", "Clinical Technician (dialysis)", /dialysis/i, [13, 13, 0, 0]),
  s("Paramedical", "Multipurpose Technician", /multi\s*purpose/i, [7, 6, 4, 3]),
  s("Administrative and support", "Biomedical Engineer", /biomedical\s+eng/i, [1, 0, 0, 0]),
  s("Administrative and support", "Biomedical Technician", /biomedical\s+tech/i, [1, 1, 0, 0]),
  s("Administrative and support", "Accountant", /accountant/i, [1, 1, 1, 1]),
  s("Administrative and support", "IT Manager", /\bit\s+manager|information\s+tech/i, [1, 1, 1, 1]),
  s("Administrative and support", "Store Keeper", /store\s*keeper/i, [3, 3, 3, 1]),
  s("Administrative and support", "Computer Operator", /computer\s+operator|data\s+entry/i, [47, 32, 17, 10]),
  s("Administrative and support", "Security Guard", /security|chowkidar/i, [40, 20, 16, 12]),
  s("Administrative and support", "Cleaners / Sweepers", /clean|sweep/i, [55, 31, 29, 9]),
  s("Administrative and support", "Ward Orderly", /orderly|ward\s+boy|ward\s+attend/i, [150, 110, 50, 30]),
  s("Administrative and support", "Plumber", /plumb/i, [3, 2, 1, 1]),
  s("Administrative and support", "Electrician", /electrician/i, [3, 2, 1, 1]),
  s("Administrative and support", "Tube Well Operator", /tube\s*well/i, [3, 3, 3, 3]),
  s("Administrative and support", "Telephone Operator", /telephone/i, [6, 4, 3, 2]),
  s("Administrative and support", "Naib Qasid", /naib\s*qasid/i, [8, 6, 4, 3]),
];

/** The printed total for each group of staff. */
export const KP_STAFF_GROUP_TOTALS: Readonly<Record<StaffGroup, ByCategory>> = {
  Management: [4, 4, 3, 3],
  Specialists: [40, 29, 15, 6],
  "Medical officers": [134, 85, 46, 17],
  Nursing: [387, 234, 85, 18],
  "Non-medical": [19, 11, 5, 3],
  Paramedical: [195, 103, 68, 39],
  "Administrative and support": [352, 137, 139, 81],
};
