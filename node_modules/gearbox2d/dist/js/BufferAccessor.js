/**
 * BufferView provides a way to access a typed array with a fixed stride.
 * It encapsulates the (index * stride) + offset calculation.
 */
export class BufferView {
    constructor(data, stride) {
        this.data = data;
        this.stride = stride;
    }
    getIndexOffset(index, offset) {
        return offset * this.stride + index;
    }
    get(index, offset) {
        return this.data[this.getIndexOffset(index, offset)];
    }
    set(index, offset, value) {
        this.data[this.getIndexOffset(index, offset)] = value;
    }
    add(index, offset, value) {
        this.data[this.getIndexOffset(index, offset)] += value;
    }
}
/**
 * RowView provides a view into a single "row" (object) within a BufferView.
 * It uses a getter for index and data to ensure it stays in sync if they change.
 */
export class RowView {
    constructor(getBuffer, stride, getIndex) {
        this.getBuffer = getBuffer;
        this.stride = stride;
        this.getIndex = getIndex;
    }
    getIndexOffset(offset) {
        return offset * this.stride + this.getIndex();
    }
    get(offset) {
        return this.getBuffer()[this.getIndexOffset(offset)];
    }
    set(offset, value) {
        this.getBuffer()[this.getIndexOffset(offset)] = value;
    }
    add(offset, value) {
        this.getBuffer()[this.getIndexOffset(offset)] += value;
    }
}
//# sourceMappingURL=BufferAccessor.js.map