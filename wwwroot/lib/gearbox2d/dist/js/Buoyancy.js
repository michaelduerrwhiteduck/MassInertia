export function buoyancyParameters(options) {
    const { depth = 1, hull } = options === true ? {} : options;
    if (!Number.isFinite(Math.fround(depth)) || Math.fround(depth) <= 0)
        throw new RangeError("Invalid buoyancy depth");
    if (hull && (hull.length < 3 || hull.length > 8))
        throw new RangeError("Hull requires 3 to 8 vertices");
    const coordinates = [];
    for (const p of hull !== null && hull !== void 0 ? hull : [])
        coordinates.push(p.x, p.y);
    return [depth, coordinates];
}
//# sourceMappingURL=Buoyancy.js.map