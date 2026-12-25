var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import gearbox from "./engine.js";
/**
 * Standalone CDN entry point.
 * This file is bundled by esbuild with the WASM inlined as a Base64 string.
 * It attaches the gearbox engine to the global window object.
 */
// @ts-ignore
const inlinedWasmMTPatchBase64 = typeof __WASM_MT_PATCH_BASE64__ !== "undefined" ? __WASM_MT_PATCH_BASE64__ : null;
// @ts-ignore
const inlinedWasmSTBase64 = typeof __WASM_ST_BASE64__ !== "undefined" ? __WASM_ST_BASE64__ : null;
function base64ToUint8Array(base64) {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
}
function decodePatch(stData, patchData) {
    const view = new DataView(patchData.buffer, patchData.byteOffset, patchData.byteLength);
    const targetSize = view.getUint32(0, false);
    const outData = new Uint8Array(targetSize);
    let pIdx = 4;
    let oIdx = 0;
    while (pIdx < patchData.length) {
        const opcode = patchData[pIdx++];
        if (opcode === 1) {
            // COPY
            const offset = (patchData[pIdx] << 16) | (patchData[pIdx + 1] << 8) | patchData[pIdx + 2];
            pIdx += 3;
            const length = view.getUint16(pIdx, false);
            pIdx += 2;
            outData.set(stData.subarray(offset, offset + length), oIdx);
            oIdx += length;
        }
        else if (opcode === 2) {
            // INSERT
            const length = view.getUint16(pIdx, false);
            pIdx += 2;
            outData.set(patchData.subarray(pIdx, pIdx + length), oIdx);
            pIdx += length;
            oIdx += length;
        }
        else {
            throw new Error(`Unknown patch opcode: ${opcode}`);
        }
    }
    return outData;
}
const originalInit = gearbox.init.bind(gearbox);
gearbox.init = (...args_1) => __awaiter(void 0, [...args_1], void 0, function* (options = {}) {
    if (options.wasmBinary) {
        return originalInit(options);
    }
    const requestedMode = options.mode || "auto";
    const isIsolated = typeof self !== "undefined" && self.crossOriginIsolated;
    const supportsThreads = isIsolated && typeof SharedArrayBuffer !== "undefined";
    let useMT = false;
    if (requestedMode === "mt") {
        useMT = true;
    }
    else if (requestedMode === "st") {
        useMT = false;
    }
    else {
        useMT = supportsThreads;
    }
    if (inlinedWasmSTBase64) {
        const stBinary = base64ToUint8Array(inlinedWasmSTBase64);
        if (useMT && inlinedWasmMTPatchBase64) {
            const patchBinary = base64ToUint8Array(inlinedWasmMTPatchBase64);
            const mtBinary = decodePatch(stBinary, patchBinary);
            return originalInit(Object.assign({ wasmBinary: mtBinary }, options));
        }
        return originalInit(Object.assign({ wasmBinary: stBinary }, options));
    }
    return originalInit(options);
});
window.gearbox = gearbox;
export default gearbox;
//# sourceMappingURL=cdn.js.map