import type { Point } from "./polygon-utils.js";
export interface FlatWater {
    surfacePoint: Point;
    /** Fluid density in kg/m³. Defaults to 1000. */
    density?: number;
    /** Split automatic drag surfaces at the waterline. Defaults to false. */
    drag?: boolean;
    /** Uniform current in world m/s for water drag. Defaults to still water. */
    velocity?: Point;
}
export interface BuoyancyOptions {
    /** Out-of-plane depth in metres. Defaults to one. */
    depth?: number;
    /** Watertight convex outline, relative to the body's center of mass. */
    hull?: Point[];
}
export interface Submersion {
    area: number;
    volume: number;
    center: Point | null;
}
export declare function buoyancyParameters(options: true | BuoyancyOptions): [number, number[]];
