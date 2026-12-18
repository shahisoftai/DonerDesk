/**
 * The shared components that translate their own text props (through `txNode`, or the language hook for a placeholder), and which props.
 * A string written in one of these props at a call site (`<Field label="Notes" />`) is a screen sentence like any `<Tx>`: it needs its four
 * translations, and the unit test finds it from this table. Add a component here when it starts translating a prop.
 */
export const TRANSLATED_PROPS: Readonly<Record<string, readonly string[]>> = {
  Field: ["label", "description", "hint"],
  Input: ["placeholder", "aria-label"],
  Textarea: ["placeholder", "aria-label"],
  Select: ["aria-label"],
  PageHeader: ["title", "description"],
  Section: ["title", "description"],
  InlineAlert: ["title"],
  InlineError: ["title"],
  Dialog: ["title"],
  ConfirmDialog: ["title", "message", "confirmLabel"],
  OverviewSection: ["kicker", "title", "linkLabel"],
  StatCard: ["label", "hint"],
  CardHead: ["title", "note"],
  ListEditor: ["label", "hint", "addLabel"],
  Group: ["title"],
  Check: ["label", "hint"],
  AskPanel: ["buttonLabel"],
  TextImportPanel: ["title", "intro", "fileHelp", "createLabel", "viewLabel"],
};
