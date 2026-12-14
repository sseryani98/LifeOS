import AppComponent from "sap/fe/core/AppComponent";

/**
 * CSV Import Wizard root: an AppComponent, since the page's macros tables and
 * fields need one as their owner to render.
 *
 * @namespace com.financialplanner.csvimportwizard
 */
export default class Component extends AppComponent {
  public static metadata = {
    manifest: "json",
  };
}
