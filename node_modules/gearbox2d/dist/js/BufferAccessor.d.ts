/**
 * BufferView provides a way to access a typed array with a fixed stride.
 * It encapsulates the (index * stride) + offset calculation.
 */
export declare class BufferView<T extends Float32Array | Int32Array> {
    data: T;
    readonly stride: number;
    constructor(data: T, stride: number);
    protected getIndexOffset(index: number, offset: number): number;
    get(index: number, offset: number): number;
    set(index: number, offset: number, value: number): void;
    add(index: number, offset: number, value: number): void;
}
/**
 * RowView provides a view into a single "row" (object) within a BufferView.
 * It uses a getter for index and data to ensure it stays in sync if they change.
 */
export declare class RowView<T extends Float32Array | Int32Array> {
    private getBuffer;
    private readonly stride;
    private getIndex;
    constructor(getBuffer: () => T, stride: number, getIndex: () => number);
    private getIndexOffset;
    get(offset: number): number;
    set(offset: number, value: number): void;
    add(offset: number, value: number): void;
}
