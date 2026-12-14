/**
 * The words of the Phase 74.5 questions (recorded clip, week, fortnight, month, person, serial number, who added it). English only for now,
 * kept in one file so the native-review batch is a single move into the typed catalogue.
 */
export const SYSTEM_COPY = {
  record: "Record", stop: "Stop", recording: "Recording…", noMic: "This phone or browser cannot record sound here. Choose a recording from the files instead.",
  micDenied: "The microphone was not allowed. Allow it in the browser settings and try again.", another: "Record another", chooseClip: "Or choose a recording", clipHelp: "A short recording, up to 10 MB.",
  weekHint: "A week such as 2026W07 (weeks start on Sunday).", fortnightHint: "Two weeks such as 2026W07-W08, starting on an odd week.", monthHint: "A month such as 2026-03.",
  chooseUser: "Choose a person", noPeople: "No people to choose from here.",
  serial: "Given when the record is sent", added: "Filled in by the system", unitBeside: "",
} as const;
