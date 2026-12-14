/**
 * Display formatters for the CSV Import Wizard. Object-literal module — no
 * UI5 class, so no @namespace is needed.
 */
export default {
  /**
   * Renders a vendor name for the summary, falling back to a dash when the
   * batch had no categorized vendor.
   * @param name the top vendor name, or null
   * @returns the name, or an em dash when absent
   */
  formatVendorName(name: string | null | undefined): string {
    return name ? name : "—";
  },
};
