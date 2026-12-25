function definition({ region, force, mask }) {
    const circle = region.shape === "circle";
    const [x, y, endX, endY] = circle
        ? [region.x, region.y, region.radius, 0]
        : [region.minX, region.minY, region.maxX, region.maxY];
    if (![x, y, endX, endY, force.x, force.y].every((v) => Number.isFinite(Math.fround(v)))) {
        throw new RangeError("Force and region coordinates must be finite");
    }
    if (circle ? endX < 0 : endX < x || endY < y)
        throw new RangeError("Invalid force field bounds");
    if (mask !== undefined && (!Number.isInteger(mask) || mask < -0x80000000 || mask > 0xffffffff)) {
        throw new RangeError("Field mask must be a 32-bit integer");
    }
    return { circle, x, y, endX, endY, fx: force.x, fy: force.y, filtered: mask !== undefined, mask: mask >>> 0 };
}
export class ForceField {
    /** @internal Create fields through World.createForceField. */
    constructor(owner, options) {
        this.owner = owner;
        this.id = owner.world.createForceField(definition(options));
    }
    /** Replace the complete definition before the next physics step. */
    update(options) {
        var _a;
        if (!this.id || !((_a = this.owner.world) === null || _a === void 0 ? void 0 : _a.updateForceField(this.id, definition(options)))) {
            throw new Error("Force field is no longer in its world");
        }
    }
    remove() {
        var _a;
        if (this.id)
            (_a = this.owner.world) === null || _a === void 0 ? void 0 : _a.removeForceField(this.id);
        this.id = 0;
    }
}
//# sourceMappingURL=ForceField.js.map