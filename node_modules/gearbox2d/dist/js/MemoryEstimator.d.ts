/**
 * Constants for estimating JS object memory usage in bytes.
 * These are based on typical V8 overheads.
 */
export declare const JS_OVERHEAD: {
    OBJECT_BASE: number;
    ARRAY_BASE: number;
    ARRAY_ELEMENT: number;
    MAP_BASE: number;
    MAP_ENTRY: number;
    BUFFER_VIEW: number;
    ROW_VIEW: number;
    STRING_BASE: number;
    STRING_CHAR: number;
};
/**
 * Estimates the memory usage of a string.
 */
export declare function estimateStringMemory(str?: string): number;
/**
 * Estimates the memory usage of an array.
 */
export declare function estimateArrayMemory<T>(arr: T[]): number;
/**
 * Estimates the memory usage of a map or object used as a map.
 */
export declare function estimateMapMemory(obj: Record<string | number, any>): number;
