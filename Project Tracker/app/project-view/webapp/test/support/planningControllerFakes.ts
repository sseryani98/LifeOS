// Drives the page controller's custom dialogs: the page harness, plus the dialog
// helper, the planning read, the three dialog writes and every message recorded.

import ProjectViewService from "com/lifeos/projecttracker/projectview/model/ProjectViewService";
import DialogManager from "com/lifeos/shared/DialogManager";
import Messaging from "com/lifeos/shared/Messaging";
import type Event from "sap/ui/base/Event";
import JSONModel from "sap/ui/model/json/JSONModel";
import type { PlanningSource } from "com/lifeos/projecttracker/projectview/model/types";

import { CHAIN_ROUTE, PAGE_DIALOG, READ_FAILURE } from "../data/constants";

import { buildPageController } from "./pageControllerFakes";
import { buildPlanningSource } from "./sprintPlanningFakes";

/**
 * Builds the controller with every custom-dialog collaborator recorded. A write
 * lands with its warnings, is refused, or is held until resolveWrite() is called.
 * @param options how the planning read and the writes answer
 * @param options.source page values the planning read answers with
 * @param options.warnings the warnings a landed write carries
 * @param options.refusal the error a write is refused with
 * @param options.hold whether a write waits for resolveWrite()
 * @param options.planningReadFails whether the planning read rejects
 * @returns the harness; call restore() in afterEach
 */
export const buildPlanningHarness = (
  options: {
    source?: Partial<PlanningSource>;
    warnings?: string[];
    refusal?: Error;
    hold?: boolean;
    planningReadFails?: boolean;
  } = {},
) => {
  const base = buildPageController({ hash: CHAIN_ROUTE.BARE_HASH });
  const opened: Array<{ fragment: string; model: string; data: Record<string, unknown> }> = [];
  const closed: string[] = [];
  const models = new Map<string, JSONModel>();
  const writes: unknown[][] = [];
  const shown: Array<{ method: string; key: string; args: string[] }> = [];
  const planningReads = { count: 0 };
  const held: { resolveWrite: () => void } = { resolveWrite: () => undefined };

  const dialogIds: Record<string, string> = {
    [PAGE_DIALOG.PLANNING_FRAGMENT]: PAGE_DIALOG.PLANNING_DIALOG_ID,
    [PAGE_DIALOG.COMPLETION_FRAGMENT]: PAGE_DIALOG.COMPLETION_DIALOG_ID,
  };
  const serviceProto = ProjectViewService.prototype as unknown as Record<string, unknown>;
  const dialogProto = DialogManager.prototype as unknown as Record<string, unknown>;
  const messagingProto = Messaging.prototype as unknown as Record<string, unknown>;
  const stubbed = {
    service: ["readPlanningSource", "submitSprintPlan", "addStory", "submitInitiativeCompletion"],
    dialog: ["open", "openWithModel", "close", "readModel"],
    messaging: ["showToast", "showConfirm", "showError", "showSuccess", "showWarning"],
  };
  const originals = new Map<string, unknown>();
  for (const name of stubbed.service) originals.set(`service.${name}`, serviceProto[name]);
  for (const name of stubbed.dialog) originals.set(`dialog.${name}`, dialogProto[name]);
  for (const name of stubbed.messaging) originals.set(`messaging.${name}`, messagingProto[name]);

  /**
   * Settles one write the way the options say.
   * @param landed what a landed write resolves with
   * @returns the write's outcome
   */
  const settleWrite = (landed: unknown): Promise<unknown> => {
    if (options.refusal) return Promise.reject(options.refusal);
    if (!options.hold) return Promise.resolve(landed);
    return new Promise(resolve => {
      held.resolveWrite = () => {
        resolve(landed);
      };
    });
  };

  serviceProto.readPlanningSource = () => {
    planningReads.count += 1;
    if (options.planningReadFails) return Promise.reject(new Error(READ_FAILURE.MESSAGE));
    return Promise.resolve(buildPlanningSource(options.source));
  };
  serviceProto.submitSprintPlan = (_page: unknown, plan: unknown) => {
    writes.push(["plan", plan]);
    return settleWrite([...(options.warnings ?? [])]);
  };
  serviceProto.addStory = (_page: unknown, target: unknown, story: unknown) => {
    writes.push(["story", target, story]);
    return settleWrite([...(options.warnings ?? [])]);
  };
  serviceProto.submitInitiativeCompletion = (_page: unknown, mergeCommit: unknown, tag: unknown) => {
    writes.push(["complete", mergeCommit, tag]);
    return settleWrite(undefined);
  };

  const buildDialog = (fragment: string) => ({
    isA: () => true,
    getModel: (name: string) => models.get(name),
    close: () => {
      closed.push(dialogIds[fragment] ?? fragment);
    },
    open: () => undefined,
  });
  dialogProto.open = (fragment: string) => {
    opened.push({ fragment, model: "", data: {} });
    return Promise.resolve(buildDialog(fragment));
  };
  dialogProto.openWithModel = (fragment: string, model: string, data: Record<string, unknown>) => {
    opened.push({ fragment, model, data });
    const existing = models.get(model);
    if (existing) existing.setData(data);
    else models.set(model, new JSONModel(data));
    return Promise.resolve(buildDialog(fragment));
  };
  dialogProto.close = (dialogId: string) => {
    closed.push(dialogId);
  };
  dialogProto.readModel = (_event: unknown, name: string) => models.get(name);
  for (const name of stubbed.messaging) {
    messagingProto[name] = (key: string, args: string[] = []) => {
      shown.push({ method: name, key, args: [...args] });
      return Promise.resolve(false);
    };
  }
  base.controller.getView()?.setModel(
    {
      getResourceBundle: () => ({
        getText: (key: string, args?: string[]) => (args ? `${key}:${args.join(",")}` : key),
      }),
    } as never,
    "i18n",
  );

  return {
    ...base,
    opened,
    closed,
    writes,
    shown,
    planningReads,
    readDialogModel: (name: string) => models.get(name) as JSONModel,
    resolveWrite: () => {
      held.resolveWrite();
    },
    restore: () => {
      for (const name of stubbed.service) {
        const original = originals.get(`service.${name}`);
        if (original === undefined) Reflect.deleteProperty(serviceProto, name);
        else serviceProto[name] = original;
      }
      for (const name of stubbed.dialog) dialogProto[name] = originals.get(`dialog.${name}`);
      for (const name of stubbed.messaging) messagingProto[name] = originals.get(`messaging.${name}`);
      base.restore();
    },
  };
};

/**
 * Builds a press event from a control inside one of the dialogs.
 * @param source the pressed control, by default one bound to nothing
 * @param parameters the event's parameters by name
 * @returns the event
 */
export const buildControlEvent = (source: object = {}, parameters: Record<string, unknown> = {}): never =>
  ({
    getSource: () => source,
    getParameter: (name: string) => parameters[name],
    getParameters: () => ({ ...parameters }),
  }) as unknown as Event as never;

/**
 * Builds a control bound to one row of the planning dialog's model.
 * @param model the dialog's model
 * @param index the row's index
 * @returns the control as an event source
 */
export const buildRowControl = (model: JSONModel, index: number) => ({
  getBindingContext: (name?: string) =>
    name === PAGE_DIALOG.PLANNING_MODEL ? model.createBindingContext(`/rows/${index}`) : undefined,
  getModel: (name?: string) => (name === PAGE_DIALOG.PLANNING_MODEL ? model : undefined),
  getParent: () => undefined,
});

/**
 * Builds a write's rejection as the OData model hands it over: the top-level
 * message, plus the server's error body with its target and details.
 * @param message the rejection's own message
 * @param error the server's error body
 * @param error.message the body's message
 * @param error.target the field the body names, if any
 * @param error.details the folded refusals, each with its own target
 * @returns the rejection
 */
export const buildServerRefusal = (
  message: string,
  error: {
    message?: string;
    target?: string;
    details?: ReadonlyArray<{ readonly message: string; readonly target?: string }>;
  },
): Error => Object.assign(new Error(message), { error });

/**
 * Collects every text a model's data holds, at any depth, so a message shown
 * inline is found wherever the dialog keeps it.
 * @param value the data, or any part of it
 * @returns every string found
 */
export const collectTexts = (value: unknown): string[] => {
  if (typeof value === "string") return [value];
  if (value && typeof value === "object") return Object.values(value).flatMap(collectTexts);
  return [];
};
