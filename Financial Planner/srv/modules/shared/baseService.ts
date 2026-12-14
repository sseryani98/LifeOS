import type cds from "@sap/cds";

import { Logger } from "./logger.js";
import { MessagingUtility } from "./messagingUtility.js";

/**
 * Base class for all Service modules.
 * Services contain business logic and delegate validation to Validators.
 */
export class BaseService {
  protected readonly logger: Logger;

  /**
   * Creates a new Service instance with a named logger.
   * @param moduleName - Namespace used to tag this service's log entries
   */
  constructor(moduleName: string) {
    this.logger = new Logger(moduleName);
  }

  /**
   * Reads the key of the entity a bound action is called on.
   * @param req The bound action request.
   * @returns The entity's ID.
   */
  protected _readBoundKey(req: cds.Request): string {
    return (req.params.at(-1) as { ID: string }).ID;
  }

  /**
   * Reports each validation error against its field target as a 400.
   * @param req Request to accumulate errors on.
   * @param errors Validation errors to report.
   */
  protected _raiseErrors(
    req: cds.Request,
    errors: { field: string; messageKey: string }[],
  ): void {
    for (const error of errors) {
      req.error({
        code: error.messageKey,
        message: MessagingUtility.getText(error.messageKey),
        target: error.field,
        status: 400,
      });
    }
  }

  /**
   * Refuses the request with one translated message. Raised rather than
   * thrown, since a facade's wrapper turns every throw into a 500.
   * @param req Request to refuse.
   * @param refusal The status, the message key, its placeholder values and the target.
   * @param refusal.status HTTP status of the refusal.
   * @param refusal.messageKey Message key, also the error code.
   * @param refusal.params Values for the message's placeholders.
   * @param refusal.target The element the refusal points at.
   */
  protected _raiseRefusal(
    req: cds.Request,
    refusal: { status: number; messageKey: string; params?: string[]; target?: string },
  ): void {
    req.error({
      code: refusal.messageKey,
      message: MessagingUtility.getText(refusal.messageKey, refusal.params),
      target: refusal.target,
      status: refusal.status,
    });
  }
}
