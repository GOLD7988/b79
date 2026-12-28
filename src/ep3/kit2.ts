import { Ep } from "../ep2/ep";
export const deg = (x: number) => (x * Math.PI) / 180;
/** black-green water at the bottom of the lake */
export const under = (e: Ep, k = 1, lamps: any[] = [], fog: [string, number, number] = ["#0b2430", 8, 110]) => { e.sky({ top: "#0d2b38", mid: "#0a2230", hor: "#07161f", stars: 0, band: 0, low: 0.5 }); e.light({ dir: [0.1, 1, 0.2], at: [0, 0, -40], size: 60, key: [0.2 * k, 0.42 * k, 0.46 * k], amb: [0.07 * k, 0.15 * k, 0.2 * k], sky: [0.04 * k, 0.09 * k, 0.12 * k], lamps, fog }); };
