import { CHAIN } from "com/lifeos/projecttracker/projectview/model/constants";
import type HashChanger from "sap/ui/core/routing/HashChanger";
import type Router from "sap/ui/core/routing/Router";

/**
 * Keeps the chain's story in the URL, so a copied link reopens on it.
 *
 * @namespace com.lifeos.projecttracker.projectview.model
 */
export default class ChainRoute {
  private readonly router: Router;
  private readonly hashChanger: HashChanger;

  /**
   * @param router the app's router, which parses the hash into route arguments
   * @param hashChanger the hash changer the story is written through
   */
  public constructor(router: Router, hashChanger: HashChanger) {
    this.router = router;
    this.hashChanger = hashChanger;
  }

  /**
   * Reads the story the route carries, so a shared link opens on its chain.
   * @returns the requested story reference, if any
   */
  public readStory(): string | undefined {
    const query = this.router.getRouteInfoByHash(
      this.router.getHashChanger().getHash(),
    )?.arguments[CHAIN.QUERY_PARAMETER] as Record<string, string> | undefined;
    return query?.[CHAIN.STORY_PARAMETER];
  }

  /**
   * Replaces the history entry, or every pick fills the back button.
   * @param storyRef the story's qualified reference
   */
  public writeStory(storyRef: string): void {
    // Written as the hash, not through navTo: the route's query segment
    // refuses the slash every story reference carries.
    this.hashChanger.replaceHash(
      `?${CHAIN.STORY_PARAMETER}=${storyRef}`,
      CHAIN.HISTORY_DIRECTION,
    );
  }
}
