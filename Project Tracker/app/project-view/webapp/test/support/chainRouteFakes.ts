// No FE runtime: the router answers the data folder's route info and the
// hash changer records writes.

import ChainRoute from "com/lifeos/projecttracker/projectview/model/ChainRoute";
import type HashChanger from "sap/ui/core/routing/HashChanger";
import type Router from "sap/ui/core/routing/Router";

import { CHAIN_ROUTE } from "../data/constants";

import type { ChainRouteHarness, HashWrite } from "./types";

/**
 * Router stand-in on one hash. It parses only hashes the data folder has
 * route info for.
 * @param current the hash the router sits on, kept live so a write moves it
 * @param current.hash the hash itself
 * @returns the fake router
 */
export const buildFakeRouter = (current: { hash: string }): Router =>
  ({
    getHashChanger: () => ({ getHash: () => current.hash }),
    getRouteInfoByHash: (hash: string) => CHAIN_ROUTE.ROUTE_INFO[hash],
  }) as unknown as Router;

/**
 * The hash changer moves the router onto every write, so a read after a
 * write sees it.
 * @param hash the hash the page opened on
 * @returns the route and the writes it made
 */
export const buildChainRoute = (hash: string): ChainRouteHarness => {
  const current = { hash };
  const writes: HashWrite[] = [];
  const hashChanger: Record<string, unknown> = {};
  // Assigned, not a literal method: the name mirrors the UI5 HashChanger API.
  hashChanger.replaceHash = (next: string, direction: string) => {
    writes.push({ hash: next, direction });
    current.hash = next;
  };
  return {
    route: new ChainRoute(
      buildFakeRouter(current),
      hashChanger as unknown as HashChanger,
    ),
    writes,
  };
};
