import type { World } from "./world.js";
export type ForceFieldRegion = {
    shape: "circle";
    x: number;
    y: number;
    radius: number;
} | {
    shape: "box";
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
};
export interface ForceFieldOptions {
    region: ForceFieldRegion;
    /** World-space force in newtons, applied at the body's center. */
    force: {
        x: number;
        y: number;
    };
    /** If supplied, at least one fixture's category bits must match. */
    mask?: number;
}
export declare class ForceField {
    private owner;
    private id;
    /** @internal Create fields through World.createForceField. */
    constructor(owner: World, options: ForceFieldOptions);
    /** Replace the complete definition before the next physics step. */
    update(options: ForceFieldOptions): void;
    remove(): void;
}
