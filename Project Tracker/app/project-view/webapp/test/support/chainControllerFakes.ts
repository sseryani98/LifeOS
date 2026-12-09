// Recorders replace the page read, chain read, route and layout, so a test
// sees story selection through the chain model and hash writes alone.

import ProjectView from "com/lifeos/projecttracker/projectview/controller/ProjectView.controller";
import ProjectViewService from "com/lifeos/projecttracker/projectview/model/ProjectViewService";
import { CHAIN } from "com/lifeos/projecttracker/projectview/model/constants";
import DialogManager from "com/lifeos/shared/DialogManager";
import PageController from "sap/fe/core/PageController";
import type UI5Element from "sap/ui/core/Element";
import HashChanger from "sap/ui/core/routing/HashChanger";
import type JSONModel from "sap/ui/model/json/JSONModel";
import type Context from "sap/ui/model/odata/v4/Context";
import type ODataModel from "sap/ui/model/odata/v4/ODataModel";

import { CHAIN_DEFECT, PAGE_STATE, WORKSPACE_ROW_PATH } from "../data/constants";

import { buildChainSource } from "./chainRegistersFakes";
import { buildFakeRouter } from "./chainRouteFakes";
import type { ChainControllerHarness, HashWrite } from "./types";

/**
 * Builds the controller on one hash. Anything that would reach the backend,
 * the DOM or the real hash is a recorder.
 * @param hash the hash the page opened on
 * @param chainFailure the message the chain read fails with, or null to land it
 * @returns the harness; call restore() in afterEach
 */
export const buildChainController = (
  hash: string,
  chainFailure: string | null,
): ChainControllerHarness => {
  const hashWrites: HashWrite[] = [];
  const scrolledTo: string[] = [];
  const models = new Map<string, unknown>();
  const page = {
    getPath: () => WORKSPACE_ROW_PATH.FIRST,
    getProperty: () => "",
  } as unknown as Context;
  const bundle = {
    getResourceBundle: () => ({ getText: (key: string) => key }),
  };
  const bound: { context?: Context } = {};
  const view = {
    getBindingContext: () => bound.context,
    getModel: (name?: string) => (name === "i18n" ? bundle : models.get(name ?? "")),
    setBindingContext: (context: Context) => {
      bound.context = context;
    },
    setModel: (model: unknown, name?: string) => {
      models.set(name ?? "", model);
    },
  };

  const pageProto = PageController.prototype;
  const serviceProto = ProjectViewService.prototype;
  const dialogProto = DialogManager.prototype;
  const originals = {
    init: pageProto.onInit,
    read: serviceProto.readWorkspace,
    chain: serviceProto.readChainSource,
    save: serviceProto.saveFocus,
    close: dialogProto.close,
  };
  const toast = sap.ui.require("sap/m/MessageToast") as {
    show: (text: string) => void;
  };
  const originalShow = toast.show;
  const hashChanger = HashChanger.getInstance();

  pageProto.onInit = () => undefined;
  serviceProto.readWorkspace = () => Promise.resolve(page);
  serviceProto.readChainSource = () =>
    chainFailure === null
      ? Promise.resolve({ ...buildChainSource(), defects: CHAIN_DEFECT.ROWS })
      : Promise.reject(new Error(chainFailure));
  serviceProto.saveFocus = () => Promise.resolve();
  dialogProto.close = () => undefined;
  toast.show = () => undefined;
  // An own property shadows the prototype's, so the real hash never moves.
  hashChanger.replaceHash = (next: string, direction?: string) => {
    hashWrites.push({ hash: next, direction: String(direction) });
  };

  const controller = new ProjectView("ProjectView");
  const layout: Record<string, unknown> = {};
  // Assigned, not a literal method: the name mirrors the ObjectPageLayout API.
  layout.scrollToSection = (sectionId: string) => {
    scrolledTo.push(sectionId);
  };
  const section = { getId: () => CHAIN_DEFECT.SECTION_ID };
  Object.assign(controller, {
    getView: () => view,
    getAppComponent: () => ({
      getModel: () => ({}) as ODataModel,
      getRouter: () => buildFakeRouter({ hash }),
    }),
    onInit: ProjectView.prototype.onInit,
  });
  controller.byId = (id: string) =>
    (id === CHAIN.SECTION_ID ? section : layout) as unknown as UI5Element;
  controller.onInit();

  return {
    controller,
    hashWrites,
    scrolledTo,
    readChain: () => models.get(CHAIN.MODEL) as JSONModel,
    readPageState: () => models.get(PAGE_STATE.MODEL) as JSONModel,
    restore: () => {
      pageProto.onInit = originals.init;
      serviceProto.readWorkspace = originals.read;
      serviceProto.readChainSource = originals.chain;
      serviceProto.saveFocus = originals.save;
      dialogProto.close = originals.close;
      toast.show = originalShow;
      Reflect.deleteProperty(hashChanger, "replaceHash");
    },
  };
};

/**
 * Builds a story select's change event that picked one story.
 * @param storyRef the picked story's key
 * @returns the event, as the handler reads it
 */
export const buildStoryChange = (storyRef: string): never =>
  ({
    getParameter: (name: string) =>
      name === "selectedItem" ? { getKey: () => storyRef } : undefined,
  }) as never;

/**
 * Builds a Scope link's press event from the register row it sits on.
 * @param chain the chain model the row is bound to
 * @returns the event, as the handler reads it
 */
export const buildScopePress = (chain: JSONModel): never =>
  ({
    getSource: () => ({
      getBindingContext: () => chain.createBindingContext(CHAIN_DEFECT.ROW_PATH),
    }),
  }) as never;
