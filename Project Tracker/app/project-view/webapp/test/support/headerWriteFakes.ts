// Drives the page controller's header write handlers with the model layer, the
// dialog helper and the message popups replaced by recorders.

import ProjectView from "com/lifeos/projecttracker/projectview/controller/ProjectView.controller";
import ProjectViewService from "com/lifeos/projecttracker/projectview/model/ProjectViewService";
import DialogManager from "com/lifeos/shared/DialogManager";
import PageController from "sap/fe/core/PageController";
import JSONModel from "sap/ui/model/json/JSONModel";
import type Event from "sap/ui/base/Event";
import type Context from "sap/ui/model/odata/v4/Context";
import type ODataModel from "sap/ui/model/odata/v4/ODataModel";

import { CHAIN_ROUTE } from "../data/constants";

import { buildFakeRouter } from "./chainRouteFakes";

/**
 * Builds the controller on a fake view that echoes i18n keys, with every
 * collaborator that would reach the backend or the DOM recorded instead.
 * @param focus the focus text the page's row holds
 * @param refusal the message the next write is refused with, or null to land it
 * @returns the controller, the call records, and restore() for afterEach
 */
export const buildWriteHarness = (focus: string, refusal: string | null) => {
  const calls: string[][] = [];
  const opened: { fragment: string; model: string; data: object }[] = [];
  const closed: string[] = [];
  const toasts: string[] = [];
  const warnings: string[] = [];

  const page = { getProperty: () => focus } as unknown as Context;
  const bundle = {
    getResourceBundle: () => ({
      getText: (key: string, args?: string[]) =>
        args ? `${key}:${args.join(",")}` : key,
    }),
  };
  const view = {
    getBindingContext: () => page,
    getModel: (name?: string) => (name === "i18n" ? bundle : undefined),
    setBindingContext: () => undefined,
    setModel: () => undefined,
  };

  const pageProto = PageController.prototype;
  const dialogProto = DialogManager.prototype;
  const serviceProto = ProjectViewService.prototype;
  const originals = {
    init: pageProto.onInit,
    open: dialogProto.openWithModel,
    close: dialogProto.close,
    read: serviceProto.readWorkspace,
    save: serviceProto.saveFocus,
    narrate: serviceProto.addNarrativeEntry,
    complete: serviceProto.submitInitiativeCompletion,
  };
  const toast = sap.ui.require("sap/m/MessageToast") as {
    show: (text: string) => void;
  };
  const box = sap.ui.require("sap/m/MessageBox") as {
    warning: (text: string) => void;
  };
  const originalShow = toast.show;
  const originalWarning = box.warning;

  const settle = (): Promise<void> =>
    refusal === null ? Promise.resolve() : Promise.reject(new Error(refusal));

  pageProto.onInit = () => undefined;
  dialogProto.openWithModel = (fragment, model, data) => {
    opened.push({ fragment, model, data });
    return Promise.resolve(undefined as never);
  };
  dialogProto.close = id => {
    closed.push(id);
  };
  serviceProto.readWorkspace = () => Promise.resolve(undefined);
  serviceProto.saveFocus = (_page, text) => {
    calls.push(["saveFocus", text]);
    return settle();
  };
  serviceProto.addNarrativeEntry = (_page, kind, text) => {
    calls.push(["addNarrativeEntry", kind, text]);
    return settle();
  };
  serviceProto.submitInitiativeCompletion = (_page, commit, tag) => {
    calls.push(["complete", commit, tag]);
    return settle();
  };
  toast.show = text => {
    toasts.push(text);
  };
  box.warning = text => {
    warnings.push(text);
  };

  const controller = new ProjectView("ProjectView");
  Object.assign(controller, {
    getView: () => view,
    getAppComponent: () => ({
      getModel: () => ({}) as ODataModel,
      getRouter: () => buildFakeRouter({ hash: CHAIN_ROUTE.BARE_HASH }),
    }),
    onInit: ProjectView.prototype.onInit,
  });
  controller.onInit();

  return {
    controller,
    calls,
    opened,
    closed,
    toasts,
    warnings,
    restore: () => {
      pageProto.onInit = originals.init;
      dialogProto.openWithModel = originals.open;
      dialogProto.close = originals.close;
      serviceProto.readWorkspace = originals.read;
      serviceProto.saveFocus = originals.save;
      serviceProto.addNarrativeEntry = originals.narrate;
      serviceProto.submitInitiativeCompletion = originals.complete;
      toast.show = originalShow;
      box.warning = originalWarning;
    },
  };
};

/**
 * Builds a dialog button's press event whose enclosing dialog holds a form.
 * @param form the data the dialog's form model holds
 * @returns the event, as the dialog helper walks it
 */
export const buildDialogPress = (form: object): Event => {
  const dialog = {
    isA: () => true,
    getModel: () => new JSONModel(form),
  };
  return { getSource: () => dialog } as unknown as Event;
};
