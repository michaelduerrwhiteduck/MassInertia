import { SHAPES } from "./constants.js";
/** Resolve uniform air once when configuring the world or displaying its properties. */
export function uniformAirProperties({ temperatureC, pressurePa, density, speedOfSound } = {}) {
    if (temperatureC !== undefined || pressurePa !== undefined) {
        const kelvin = (temperatureC !== null && temperatureC !== void 0 ? temperatureC : 15) + 273.15;
        const pressure = pressurePa !== null && pressurePa !== void 0 ? pressurePa : 101325;
        if (!Number.isFinite(kelvin) || kelvin <= 0)
            throw new RangeError("Temperature must exceed absolute zero");
        if (!Number.isFinite(pressure) || pressure < 0)
            throw new RangeError("Absolute pressure must be finite and nonnegative");
        const rt = 287.05 * kelvin;
        density !== null && density !== void 0 ? density : (density = pressure / rt);
        speedOfSound !== null && speedOfSound !== void 0 ? speedOfSound : (speedOfSound = Math.sqrt(1.4 * rt));
    }
    const rho = finite(density !== null && density !== void 0 ? density : 1.225);
    if (rho < 0)
        throw new RangeError("Air density must be nonnegative");
    return { density: rho, speedOfSound: positiveSoundSpeed(speedOfSound) };
}
export function positiveSoundSpeed(value = 343) {
    const sound = finite(value);
    if (sound <= 0)
        throw new RangeError("Speed of sound must be positive");
    return sound;
}
export function finite(value) {
    if (!Number.isFinite(Math.fround(value)))
        throw new RangeError("Air and drag parameters must be finite");
    return Math.fround(value);
}
/** @internal Validate before allocating a body or modifying an existing definition. */
export function prepareAerodynamics(options) {
    var _a, _b;
    const configure = prepareGeometry(options);
    if (options === true || options.speedCurve === undefined)
        return configure;
    const { unit, points } = options.speedCurve;
    if ((unit !== "m/s" && unit !== "mach") || !Array.isArray(points) || points.length < 2)
        throw new RangeError("A speed curve needs m/s or mach and at least two points");
    const data = [];
    let last = -1;
    for (const point of points) {
        const speed = finite(point.speed), drag = finite((_a = point.drag) !== null && _a !== void 0 ? _a : 1), lift = finite((_b = point.lift) !== null && _b !== void 0 ? _b : 1);
        if (speed < 0 || speed <= last || drag < 0 || lift < 0)
            throw new RangeError("Speeds must increase and speeds and multipliers must be nonnegative");
        data.push(speed, drag, lift);
        last = speed;
    }
    return (world, id) => configure(world, id) && world.setSpeedCurve(id, unit === "mach", data);
}
function prepareGeometry(options) {
    var _a, _b;
    if (options !== true &&
        options.selfShielding &&
        (options.wings || options.proxy || (options.surfaces !== undefined && options.surfaces !== "auto")))
        throw new RangeError("Self-shielding requires automatic pressure surfaces");
    if (options !== true && options.wings !== undefined) {
        const { wings, depth, proxy, surfaces, dragCoefficient, shearCoefficient } = options;
        if (!Array.isArray(wings) ||
            !wings.length ||
            [depth, proxy, surfaces, dragCoefficient, shearCoefficient].some((v) => v !== undefined))
            throw new RangeError("Wings replace pressure and shear options");
        const data = [];
        const pi = Math.fround(Math.PI);
        for (const { x, y, chordAngle = 0, area, polar } of wings) {
            if (finite(area) <= 0 || !Array.isArray(polar) || polar.length < 2)
                throw new RangeError("Each wing needs positive area and at least two polar samples");
            data.push(finite(x), finite(y), finite(chordAngle), finite(area), polar.length);
            let last = -Infinity;
            for (const point of polar) {
                const angle = finite(point.angle), drag = finite(point.drag);
                if (angle < -pi || angle >= pi || angle <= last || drag < 0)
                    throw new RangeError("Polar angles must increase in [-π, π) and drag must be nonnegative");
                data.push(angle, finite(point.lift), drag);
                last = angle;
            }
        }
        return (world, id) => world.setLiftingSurfaces(id, data);
    }
    const shear = options === true ? 0 : finite((_a = options.shearCoefficient) !== null && _a !== void 0 ? _a : 0);
    if (shear < 0)
        throw new RangeError("Shear coefficient must be nonnegative");
    if (options !== true &&
        options.surfaces !== undefined &&
        options.surfaces !== "auto" &&
        options.surfaces !== "silhouette") {
        const cd = finite((_b = options.dragCoefficient) !== null && _b !== void 0 ? _b : 1);
        if (cd < 0 ||
            !Array.isArray(options.surfaces) ||
            !options.surfaces.length ||
            options.depth !== undefined ||
            options.proxy !== undefined)
            throw new RangeError("Drag surfaces require a nonempty list and define their own area");
        const data = [];
        for (const { x, y, normalAngle, area } of options.surfaces) {
            if (finite(area) <= 0)
                throw new RangeError("Drag surface area must be positive");
            data.push(finite(x), finite(y), finite(normalAngle), area);
        }
        return (world, id) => world.setDragSurfaces(id, cd, data, shear);
    }
    const { depth = 1, dragCoefficient = 1, proxy } = options === true ? {} : options;
    if (finite(depth) <= 0 || finite(dragCoefficient) < 0)
        throw new RangeError("Invalid depth or drag coefficient");
    if (options === true || options.surfaces === "auto" || (!proxy && options.surfaces !== "silhouette")) {
        if (proxy)
            throw new RangeError("Automatic surfaces use the body fixtures");
        return (world, id) => world.setAutomaticDrag(id, dragCoefficient, depth, shear, options !== true && !!options.selfShielding);
    }
    if (shear > 0)
        throw new RangeError("Shear requires automatic or authored surfaces");
    if (!proxy)
        return (world, id) => world.setAerodynamics(id, dragCoefficient, depth, SHAPES.POINT, 0, 0);
    const shapes = { circle: SHAPES.CIRCLE, box: SHAPES.BOX, ellipse: SHAPES.ELLIPSE, capsule: SHAPES.CAPSULE };
    const width = finite(proxy.shape === "circle" ? proxy.diameter : proxy.width);
    const height = proxy.shape === "circle" ? width : finite(proxy.height);
    if (!Object.prototype.hasOwnProperty.call(shapes, proxy.shape) ||
        width <= 0 ||
        height <= 0 ||
        (proxy.shape === "capsule" && height < width))
        throw new RangeError("Invalid aerodynamic proxy dimensions or shape");
    const shape = shapes[proxy.shape];
    return (world, id) => world.setAerodynamics(id, dragCoefficient, depth, shape, width, height);
}
//# sourceMappingURL=Aerodynamics.js.map