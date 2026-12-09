// Drives the page controller's planning dialog handlers: the header write
// harness, plus the planning reads and writes and the dialog's model recorded.

import ProjectViewService from "com/lifeos/projecttracker/projectview/model/ProjectViewService";
import { SPRINT_PLANNING } from "com/lifeos/projecttracker/projectview/model/constants";
import DialogManager from "com/lifeos/shared/DialogManager";
import JSONModel from "sap/ui/model/json/JSONModel";
import type Event from "sap/ui/base/Event";

import { buildPlanningSource } from "./sprintPlanningFakes";
import { buildWriteHarness } from "./headerWriteFakes";

/**
 * Builds the controller with the planning model layer recorded.
 * @param warnings the warnings the next sprint save carries
 * @param refusal the message the next planning write is refused with, or null
 * @returns the write harness, the planning call records, and restore()
 */
export const buildPlanningHarness = (warnings: string[], refusal: string | null) => {
  const base = buildWriteHarness("", null);
  const planCalls: unknown[][] = [];
  const dialogModel = new JSONModel({});
  const serviceProto = ProjectViewService.prototype;
  const dialogProto = DialogManager.prototype;
  const originals = {
    read: serviceProto.readPlanningSource,
    plan: serviceProto.submitSprintPlan,
    add: serviceProto.addStory,
    model: dialogProto.readModel,
  };

  serviceProto.readPlanningSource = () => Promise.resolve(buildPlanningSource());
  serviceProto.submitSprintPlan = (_page, plan) => {
    planCalls.push(["plan", plan]);
    return refusal === null ? Promise.resolve(warnings) : Promise.reject(new Error(refusal));
  };
  serviceProto.addStory = (_page, target, story) => {
    planCalls.push(["story", target, story]);
    return Promise.resolve();
  };
  dialogProto.readModel = () => dialogModel;

  return {
    ...base,
    dialogModel,
    planCalls,
    restore: () => {
      base.restore();
      serviceProto.readPlanningSource = originals.read;
      serviceProto.submitSprintPlan = originals.plan;
      serviceProto.addStory = originals.add;
      dialogProto.readModel = originals.model;
    },
  };
};

/**
 * Opens the dialog in a mode and hands its data to the dialog's model, as the
 * dialog helper would when it loads the fragment.
 * @param harness the planning harness
 * @param open the controller's open handler to press
 * @returns the data the dialog opened with
 */
export const openPlanningDialog = async (
  harness: ReturnType<typeof buildPlanningHarness>,
  open: () => void,
): Promise<Record<string, unknown>> => {
  open();
  await new Promise(resolve => setTimeout(resolve, 0));
  const data = harness.opened[harness.opened.length - 1].data as Record<string, unknown>;
  harness.dialogModel.setData(data);
  return data;
};

/**
 * Builds a control bound to one row of the dialog's model.
 * @param model the dialog's model
 * @param index the row's index
 * @param extra what the control also answers, such as its value or parameters
 * @returns the control as an event source
 */
export const buildRowControl = (model: JSONModel, index: number, extra: object = {}) => ({
  getBindingContext: (name?: string) =>
    name === SPRINT_PLANNING.MODEL ? model.createBindingContext(`/rows/${index}`) : undefined,
  getModel: (name?: string) => (name === SPRINT_PLANNING.MODEL ? model : undefined),
  ...extra,
});

/**
 * Builds an event whose source is the given control.
 * @param source the control
 * @param parameters the event's parameters by name
 * @returns the event
 */
export const buildControlEvent = (source: object, parameters: Record<string, unknown> = {}): Event =>
  ({ getSource: () => source, getParameter: (name: string) => parameters[name] }) as unknown as Event;
