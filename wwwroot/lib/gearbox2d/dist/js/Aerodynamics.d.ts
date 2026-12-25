import type { CppWorld } from "./wasm-types.js";
/** World-space velocity in m/s and volumetric density in kg/m³. */
export interface UniformAir {
    /** Dry-air temperature above absolute zero. Supplying either atmospheric input
     * enables ideal gas defaults of 15 °C and 101325 Pa for omitted inputs. */
    temperatureC?: number;
    /** Absolute pressure in Pa, including zero for vacuum. */
    pressurePa?: number;
    /** Overrides the derived sound speed. Defaults to 343 m/s without atmospheric inputs. */
    speedOfSound?: number;
    velocity?: {
        x: number;
        y: number;
    };
    density?: number;
}
/** Resolve uniform air once when configuring the world or displaying its properties. */
export declare function uniformAirProperties({ temperatureC, pressurePa, density, speedOfSound }?: UniformAir): {
    density: number;
    speedOfSound: number;
};
export declare function positiveSoundSpeed(value?: number): number;
export interface AirGrid {
    /** Uniform speed of sound in m/s. Defaults to 343. */
    speedOfSound?: number;
    columns: number;
    rows: number;
    origin: {
        x: number;
        y: number;
    };
    /** Distance between adjacent sample centers in metres. */
    spacing: number;
    /** Row-major triples of vx, vy and density. Copied when set. */
    samples: Float32Array;
}
export interface DragSurface {
    /** Body-local offset from the center of mass, in metres. */
    x: number;
    y: number;
    /** Angle of the two-sided surface normal from local +x, in radians. */
    normalAngle: number;
    /** Broadside area in square metres, including out-of-plane depth. */
    area: number;
}
/** One sample of a periodic lift and drag curve. */
export interface PolarPoint {
    /** Angle of attack in radians, increasing from -π inclusive to π exclusive. */
    angle: number;
    lift: number;
    drag: number;
}
export interface LiftingSurface {
    /** Body-local center of pressure relative to the center of mass, in metres. */
    x: number;
    y: number;
    /** Forward chord direction from local +x in radians. Defaults to zero. */
    chordAngle?: number;
    /** Reference area in square metres. */
    area: number;
    /** At least two ordered samples. Interpolation wraps around reverse flight. */
    polar: readonly PolarPoint[];
}
export interface SpeedCurve {
    unit: "m/s" | "mach";
    /** Increasing nonnegative speeds. Multipliers default to one and hold at the endpoints. */
    points: readonly {
        speed: number;
        drag?: number;
        lift?: number;
    }[];
}
export interface AerodynamicsOptions {
    /** Account for geometric shelter within automatic outlines, separately in air and water. Defaults to false. */
    selfShielding?: boolean;
    /** Scale air drag (including shear) and wing lift at local relative speed. */
    speedCurve?: SpeedCurve;
    /** Replaces automatic pressure and authored plates on this body. Air only. */
    wings?: readonly LiftingSurface[];
    dragCoefficient?: number;
    /** Dimensionless tangential resistance on automatic or authored surfaces. Defaults to zero. */
    shearCoefficient?: number;
    /** Out-of-plane depth in metres for generated surfaces or silhouette drag. Defaults to one. */
    depth?: number;
    proxy?: {
        shape: "circle";
        diameter: number;
    } | {
        shape: "box" | "ellipse" | "capsule";
        width: number;
        height: number;
    };
    /** Defaults to automatic exterior surfaces. Authored plates specify their own area and position. */
    surfaces?: "auto" | "silhouette" | readonly DragSurface[];
}
export declare function finite(value: number): number;
/** @internal Validate before allocating a body or modifying an existing definition. */
export declare function prepareAerodynamics(options: true | AerodynamicsOptions): (world: CppWorld, id: number) => boolean;
