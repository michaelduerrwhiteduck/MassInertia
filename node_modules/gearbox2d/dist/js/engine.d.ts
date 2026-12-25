import { DebugGraphics } from "./debug-graphics.js";
import { World } from "./world.js";
import * as polygon from "./polygon-utils.js";
import type { CppVec2 } from "./wasm-types.js";
export type GearboxMode = "auto" | "mt" | "st";
/**@type {Gearbox} */
export declare class Gearbox {
    isInitialized: boolean;
    debug: DebugGraphics;
    mode: "mt" | "st";
    shapes: {
        POINT: number;
        CIRCLE: number;
        AABB: number;
        BOX: number;
        ELLIPSE: number;
        CAPSULE: number;
        POLYGON: number;
    };
    bodyTypes: {
        DYNAMIC_OBJECT: number;
        FIXED_OBJECT: number;
        KINEMATIC_OBJECT: number;
    };
    queryFlags: {
        UNIQUE_BODIES: number;
        SKIP_SENSORS: number;
        RAY_ALL: number;
    };
    polygon: {
        makeRegularPolygon: typeof polygon.makeRegularPolygon;
        makeStar: typeof polygon.makeStar;
    };
    private _module;
    private _worldC;
    private _vec2C;
    private _initPromise;
    constructor();
    get Vec2(): new (x: number, y: number) => CppVec2;
    _initCheck(): void;
    init(options?: {
        wasmBinary?: Uint8Array;
        mode?: GearboxMode;
    }): Promise<void>;
    getWasmMemory(): number;
    createWorld(): World;
}
declare const gearbox: Gearbox;
export default gearbox;
