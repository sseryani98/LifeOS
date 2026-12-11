import { DIALOG_FRAGMENTS } from "./dialogFragments.js";

/** Each custom dialog with the banned controls it is built from, which only its Dialog root lets through. */
export const DIALOG_FRAGMENT_CONTROLS = [
  {
    label: "Sprint Planning",
    fragment: DIALOG_FRAGMENTS.SPRINT_PLANNING,
    controls: [
      "sap.m.CheckBox",
      "sap.m.Input",
      "sap.m.List",
      "sap.m.Select",
      "sap.m.Table",
      "sap.m.TextArea",
    ],
  },
  {
    label: "Complete Initiative",
    fragment: DIALOG_FRAGMENTS.COMPLETE_INITIATIVE,
    controls: ["sap.m.Input"],
  },
] as const;
