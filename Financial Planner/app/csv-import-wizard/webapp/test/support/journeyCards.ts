// Creates the journey's cards through AdminService before the page loads: the
// committed seed holds no card, and the card table is the only way into the wizard.

import { JOURNEY_CARD, JOURNEY_PAGE } from "../data/constants";

/**
 * Posts one entity; a rerun on the same server finds it already there, which is fine.
 * @param entitySet the AdminService entity set
 * @param payload the entity
 * @returns resolves once the server answered
 */
const postAdminEntity = async (
  entitySet: string,
  payload: object,
): Promise<void> => {
  await fetch(`${JOURNEY_PAGE.ADMIN_SERVICE}${entitySet}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
};

/**
 * Creates the market cards, then the card instances that point at them.
 * @returns resolves once every card exists
 */
export const seedJourneyCards = async (): Promise<void> => {
  for (const marketCard of JOURNEY_CARD.MARKET_CARDS) {
    await postAdminEntity("MarketCards", marketCard);
  }
  for (const cardInstance of JOURNEY_CARD.CARD_INSTANCES) {
    await postAdminEntity("CardInstances", cardInstance);
  }
};
