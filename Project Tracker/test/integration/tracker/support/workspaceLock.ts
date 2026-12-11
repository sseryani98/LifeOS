import cds from "@sap/cds";

/** One read the database ran: the entity it named, whether it locks, and the aliases it selects. */
export interface RecordedRead {
  entity: string;
  locked: boolean;
  aliases: string[];
}

const recorder: { active: boolean; reads: RecordedRead[]; registered: boolean } = {
  active: false,
  reads: [],
  registered: false,
};

/**
 * Runs one step and records every read the database ran during it, in order.
 * The SQLite profile runs one transaction at a time, so a race cannot show
 * there; the reads show whether the lock is taken, and before what.
 * @param step The step to record.
 * @returns The reads, in the order the database ran them.
 */
export const recordReadsDuring = async (step: () => Promise<unknown>): Promise<RecordedRead[]> => {
  if (!recorder.registered) {
    recorder.registered = true;
    cds.db.before("READ", (req: cds.Request) => {
      if (!recorder.active) return;
      const select = (req.query as { SELECT?: Record<string, unknown> }).SELECT ?? {};
      const from = select.from as { ref?: Array<string | { id: string }> } | undefined;
      const head = from?.ref?.[0];
      recorder.reads.push({
        entity: typeof head === "string" ? head : String(head?.id ?? ""),
        locked: Boolean(select.forUpdate),
        aliases: ((select.columns ?? []) as Array<{ as?: string }>).map(column => column.as ?? ""),
      });
    });
  }
  recorder.reads = [];
  recorder.active = true;
  try {
    await step();
  } finally {
    recorder.active = false;
  }
  return recorder.reads;
};
