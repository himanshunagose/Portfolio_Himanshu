/**
 * Which version of the portfolio visitors get. Change the two values, then build again.
 *
 * show   "both"    the map and the normal page, with a Map / Normal switch
 *        "map"     only the map
 *        "normal"  only the normal page
 *
 * first  "map" or "normal": what opens on the home page. It only matters when show is "both".
 */
export type View = "map" | "normal";

export const show: "both" | View = "both";
export const first: View = "map";
