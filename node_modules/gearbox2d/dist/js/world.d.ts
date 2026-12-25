import type { FlatWater } from "./Buoyancy.js";
import { type AirGrid, type UniformAir } from "./Aerodynamics.js";
import { BufferView } from "./BufferAccessor.js";
import { Body } from "./Body.js";
import { ForceField, type ForceFieldOptions } from "./ForceField.js";
import { Terrain, type TerrainOptions } from "./Terrain.js";
import { Fixture } from "./Fixture.js";
import { HingeJoint, DistanceJoint, SpringJoint, GearJoint } from "./joints.js";
import type { BodyOptions, FixtureOptions, JointOptions, QueryOptions, RaycastHit, RaycastOptions } from "./types.js";
import type { CppWorld } from "./wasm-types.js";
import { Nav, type NavBounds, type NavGridOptions, type NavPathResult } from "./nav.js";
export type Joint = HingeJoint | DistanceJoint | SpringJoint | GearJoint;
export declare class World {
    world: CppWorld;
    private _liveBodyFloatData;
    private _liveBodyIntData;
    private _liveFixtureFloatData;
    private _liveFixtureIntData;
    private _bodyFloats;
    private _bodyInts;
    private _fixtureFloats;
    private _fixtureInts;
    /** Heap byte length when the views were last built. 0 when no wasm getter is installed. */
    private _heapBytes;
    private _qHeader;
    private _qGeneration;
    private _qHits;
    private _rayHits;
    private _batchOffsets;
    private _batchInput;
    private _batchExclude;
    bodiesById: {
        [key: number]: Body;
    };
    bodiesByInternalId: {
        [key: number]: Body;
    };
    fixturesById: {
        [key: number]: Fixture;
    };
    fixturesByInternalId: {
        [key: number]: Fixture;
    };
    jointsById: {
        [key: number]: Joint;
    };
    jointsByInternalId: {
        [key: number]: Joint;
    };
    nextInternalBodyId: number;
    nextInternalFixtureId: number;
    nextInternalJointId: number;
    maxInternalIdThreshold: number;
    interpolationAlpha: number;
    stepCount: number;
    invDt: number;
    /** @internal */
    _wasmMemoryGetter: (() => number) | null;
    onCollisionStart?: (idA: number | undefined, idB: number | undefined, fixtureIdA: number | undefined, fixtureIdB: number | undefined, impulse: number) => void;
    onCollisionEnd?: (idA: number | undefined, idB: number | undefined, fixtureIdA: number | undefined, fixtureIdB: number | undefined) => void;
    onSleep?: (id: number | undefined) => void;
    onWake?: (id: number | undefined) => void;
    constructor(world: CppWorld);
    get liveBodyFloatData(): Float32Array;
    get liveBodyIntData(): Int32Array;
    get liveFixtureFloatData(): Float32Array;
    get liveFixtureIntData(): Int32Array;
    get bodyFloats(): BufferView<Float32Array>;
    get bodyInts(): BufferView<Int32Array>;
    get fixtureFloats(): BufferView<Float32Array>;
    get fixtureInts(): BufferView<Int32Array>;
    /** Rebuild SoA views when another allocation has replaced the wasm heap buffer. */
    private ensureViews;
    refreshViews(): void;
    clear(): void;
    destroy(): void;
    setDefragThreshold(threshold: number): void;
    /** @internal */
    getNextInternalBodyId(): number;
    /** @internal */
    getNextInternalFixtureId(): number;
    /** @internal */
    getNextInternalJointId(): number;
    defragmentInternalIds(): void;
    /** Replace the gravity-aligned water plane and optional current. */
    setWater({ surfacePoint, density, drag, velocity }: FlatWater): void;
    clearWater(): void;
    /** Replace the atmosphere. Grid samples interpolate bilinearly and clamp at the edges. */
    setAir(air: UniformAir | AirGrid): void;
    createForceField(options: ForceFieldOptions): ForceField;
    createTerrain(options?: TerrainOptions): Terrain;
    createBody(options: BodyOptions): Body;
    createFixture(bodyId: number, options: FixtureOptions): Fixture;
    removeBody(body: Body): void;
    removeObject(id: number): void;
    private removeJointInternal;
    syncIndices(): void;
    getBodyById(id: number): Body | undefined;
    getBodyCount(): number;
    iterateBodies(callback: (body: Body) => void): void;
    createHingeJoint(bodyA: Body, bodyB: Body, options: JointOptions): HingeJoint;
    createDistanceJoint(bodyA: Body, bodyB: Body, options: JointOptions): DistanceJoint;
    createSpringJoint(bodyA: Body, bodyB: Body, options: JointOptions): SpringJoint;
    createGearJoint(joint1: HingeJoint, joint2: HingeJoint, options: JointOptions): GearJoint;
    removeJoint(id: number): void;
    getJointById(id: number): Joint | undefined;
    setTimeStep(dt: number): void;
    setGravity(x: number, y: number): void;
    setHasPenetrationResolution(v: boolean): void;
    setHasRestitution(v: boolean): void;
    setHasFriction(v: boolean): void;
    setHasKrb(v: boolean): void;
    setSpeculativeMargin(v: number): void;
    getSpeculativeMargin(): number;
    getMemoryUsage(): number;
    queryBodiesAtPoint(x: number, y: number, mask?: number): number[];
    queryFixturesAtPoint(x: number, y: number, mask?: number): number[];
    /** Hits of the last query: [internalFixtureId, internalBodyId] pairs. Valid until the next query. */
    get queryHits(): Int32Array;
    /** Ray hits of the last raycast: [fraction, x, y, nx, ny] per hit. */
    get rayHits(): Float32Array;
    /** Last batch: hits of query i are pairs [batchOffsets[i], batchOffsets[i + 1]). */
    get batchOffsets(): Int32Array;
    bodyByInternalId(internalId: number): Body | undefined;
    fixtureByInternalId(internalId: number): Fixture | undefined;
    private static queryFlags;
    /** Re-fetches the query views when a buffer moved or the heap grew (detached views have length 0). */
    private syncQueryViews;
    queryAABBRaw(minX: number, minY: number, maxX: number, maxY: number, mask?: number, flags?: number): number;
    queryRadiusRaw(x: number, y: number, radius: number, mask?: number, flags?: number): number;
    raycastRaw(x1: number, y1: number, x2: number, y2: number, mask?: number, flags?: number, excludeInternalBodyId?: number): number;
    /**
     * Input buffers for queryRadiusBatchRaw, sized for at least `count` queries:
     * `centers` holds [x, y, radius] per query, `exclude` an internal body id to skip (-1 = none).
     * Write into them, then call queryRadiusBatchRaw(count). Re-get them after any other world call.
     */
    batchInput(count: number): {
        centers: Float32Array;
        exclude: Int32Array;
    };
    /** Runs `count` radius queries from batchInput() in one WASM call. Returns the total hit count. */
    queryRadiusBatchRaw(count: number, mask?: number, flags?: number): number;
    private collectBodies;
    /** Bodies with a fixture overlapping the box, ordered by fixture creation. */
    queryAABB(minX: number, minY: number, maxX: number, maxY: number, opts?: QueryOptions): Body[];
    /** Bodies with a fixture overlapping the circle. */
    queryRadius(x: number, y: number, radius: number, opts?: QueryOptions): Body[];
    private rayHit;
    /** Closest hit along (x1, y1) -> (x2, y2), or null. */
    raycast(x1: number, y1: number, x2: number, y2: number, opts?: RaycastOptions): RaycastHit<Body, Fixture> | null;
    /** Every hit along the ray, nearest first. */
    raycastAll(x1: number, y1: number, x2: number, y2: number, opts?: RaycastOptions): RaycastHit<Body, Fixture>[];
    /**
     * Many radius queries in one WASM call. `queries` holds [x, y, radius] per query; `exclude[i]`
     * (optional) is a body to leave out of query i, e.g. the querying body itself.
     * Returns one Body[] per query (unique bodies).
     */
    queryRadiusBatch(queries: ArrayLike<number>, exclude?: ArrayLike<Body | null | undefined>, opts?: QueryOptions): Body[][];
    private _nav;
    /**
     * Creates this world's nav grid (replacing any previous one). Path requests queue on it with
     * nav.request(...) and run with world.findPaths(budget), once per tick after step().
     */
    createNav(bounds: NavBounds, options?: NavGridOptions): Nav;
    /** The nav grid made by createNav, or null. */
    get nav(): Nav | null;
    /**
     * Runs every queued nav request within `budget` A* node expansions in one WASM call (see Nav.findPaths).
     * Call it once per tick, after step(); unfinished requests carry over.
     */
    findPaths(budget: number, minSlice?: number): NavPathResult[];
    step(): void;
    private convertWasmVectorToArray;
}
