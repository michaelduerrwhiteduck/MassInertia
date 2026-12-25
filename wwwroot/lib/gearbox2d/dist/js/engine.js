var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { DebugGraphics } from "./debug-graphics.js";
import { SHAPES, BODY_TYPES, QUERY_FLAGS } from "./constants.js";
import { World } from "./world.js";
import * as polygon from "./polygon-utils.js";
/**@type {Gearbox} */
export class Gearbox {
    constructor() {
        this.debug = new DebugGraphics();
        this.mode = "st";
        // Enums.
        this.shapes = SHAPES;
        this.bodyTypes = BODY_TYPES;
        this.queryFlags = QUERY_FLAGS;
        this.polygon = {
            makeRegularPolygon: polygon.makeRegularPolygon,
            makeStar: polygon.makeStar,
        };
        // Wasm module constructors.
        this._module = null;
        this._worldC = null;
        this._vec2C = null;
        this._initPromise = null;
    }
    get Vec2() {
        return this._vec2C;
    }
    _initCheck() {
        if (!this.isInitialized)
            throw new Error("Engine is not initialized. Call and await init() first.");
    }
    init() {
        return __awaiter(this, arguments, void 0, function* (options = {}) {
            if (this.isInitialized)
                return;
            if (this._initPromise)
                return this._initPromise;
            this._initPromise = (() => __awaiter(this, void 0, void 0, function* () {
                const requestedMode = options.mode || "auto";
                const isIsolated = typeof self !== "undefined" && self.crossOriginIsolated;
                const supportsThreads = isIsolated && typeof SharedArrayBuffer !== "undefined";
                let useMT = false;
                if (requestedMode === "mt") {
                    if (!supportsThreads) {
                        throw new Error("Gearbox2D: Multithreading requested but cross-origin isolation is not enabled or SharedArrayBuffer is not supported.");
                    }
                    useMT = true;
                }
                else if (requestedMode === "st") {
                    useMT = false;
                }
                else {
                    // auto
                    if (supportsThreads) {
                        useMT = true;
                    }
                    else {
                        console.warn("Gearbox2D: Cross-origin isolation is not enabled. Falling back to single-threaded mode. " +
                            "To enable multithreading, ensure your server sends: \n" +
                            "  Cross-Origin-Opener-Policy: same-origin\n" +
                            "  Cross-Origin-Embedder-Policy: require-corp\n" +
                            "To suppress this warning, explicitly set mode to 'st' in init().");
                        useMT = false;
                    }
                }
                this.mode = useMT ? "mt" : "st";
                let gearboxModule;
                if (useMT) {
                    // @ts-ignore
                    gearboxModule = (yield import("../../dist/wasm/gearbox-module-mt.js")).default;
                }
                else {
                    // @ts-ignore
                    gearboxModule = (yield import("../../dist/wasm/gearbox-module-st.js")).default;
                }
                let Module = (yield gearboxModule(options));
                this._module = Module;
                const { Vec2, World: WorldConstructor } = Module;
                this._worldC = WorldConstructor;
                this._vec2C = Vec2;
                this.isInitialized = true;
            }))();
            return this._initPromise;
        });
    }
    getWasmMemory() {
        var _a, _b, _c;
        this._initCheck();
        if (!this._module)
            return 0;
        // Emscripten modularized builds might expose memory in different ways
        const buffer = ((_a = this._module.HEAP8) === null || _a === void 0 ? void 0 : _a.buffer) ||
            ((_b = this._module.HEAPU8) === null || _b === void 0 ? void 0 : _b.buffer) ||
            ((_c = this._module.wasmMemory) === null || _c === void 0 ? void 0 : _c.buffer) ||
            this._module.buffer;
        return buffer ? buffer.byteLength : 0;
    }
    createWorld() {
        this._initCheck();
        if (!this._worldC)
            throw new Error("WASM World constructor not found.");
        const world = new World(new this._worldC());
        world._wasmMemoryGetter = () => this.getWasmMemory();
        return world;
    }
}
const gearbox = new Gearbox();
export default gearbox;
//# sourceMappingURL=engine.js.map