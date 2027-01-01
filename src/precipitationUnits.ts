/** Anbietervertrag: 1 mm Schmelzwasser entspricht 0,7 cm Neuschnee. Regen und
 * Schauer stehen in mm, Schneefall in cm; Summen nur als Wasseräquivalent bilden. */
export const SNOWFALL_CM_PER_MM=.7;
export function componentWaterEquivalent(rain:number,showers:number,snowfallCm:number){return rain+showers+snowfallCm/SNOWFALL_CM_PER_MM}
