import type { CppWorld } from "./wasm-types.js";
export type NavVec2 = {
    x: number;
    y: number;
};
export type NavDisc = {
    x: number;
    y: number;
    r: number;
};
export type NavBounds = {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
};
export type NavGridOptions = {
    /** Cell size in world units. Default 1. */
    cell?: number;
    /** Obstacles are inflated by this much (agent radius + margin). Default 0. */
    clearance?: number;
    /** Also keep `clearance` away from the bounds. Default true. */
    blockEdges?: boolean;
    /** "touching" (default): every cell an obstacle overlaps plus cells within the clearance; "centers": only cells whose centre is within it. */
    rasterize?: "touching" | "centers";
    /** Start and goal in the same cell: "goal" (default) returns [goal], "empty" no points. */
    atGoal?: "goal" | "empty";
    /** nearest free spot for a point outside the bounds next to a free cell: "center" (default) or the point itself. */
    nearestFreeOutside?: "center" | "point";
    /** Equal-f A* ties: "lowerH" (default) or "heap" (plain binary heap order). */
    astarTies?: "lowerH" | "heap";
};
/** Request modes. */
export declare const NAV_MODE: {
    /** Plain A* over the whole grid, moving obstacles included (NavGrid.findPath). */
    readonly GRID: 0;
    /** Hierarchical A* over the walls only (NavHierarchy.findPath). Needs buildHierarchy(). */
    readonly HPA: 1;
    /** HPA route refined with A* (moving obstacles included) in the clusters along it. */
    readonly HPA_CORRIDOR: 2;
};
export declare const NAV_STATUS: {
    readonly NO_PATH: 0;
    readonly PATH: 1;
    readonly NO_HIERARCHY: -2;
    readonly BAD_REQUEST: -3;
    readonly TERRAIN_UNSUPPORTED: -4;
};
export type NavRequestOptions = {
    mode?: number;
    /** Give up (no path) once a single search expands this many nodes. Default 200 000. */
    maxExpanded?: number;
    /** Extra obstacles for this request only (pushed while it searches, e.g. a detour around fire). */
    discs?: readonly NavDisc[];
};
export type NavPathResult = {
    id: number;
    status: number;
    /** Nodes expanded for this request (every slice and restart counted). */
    expanded: number;
    /** Polyline length from the start through every point. */
    length: number;
    /** Waypoints after the start, ending at the goal (or the free spot nearest to it). */
    points: NavVec2[];
};
/** The nav grid of one World. Create it with world.createNav(bounds, options). */
export declare class Nav {
    private readonly cpp;
    readonly cols: number;
    readonly rows: number;
    readonly cell: number;
    readonly bounds: NavBounds;
    private header;
    private gen;
    private reqView;
    private discView;
    private outView;
    private baseView;
    private blockedView;
    private pending;
    private pendingDiscs;
    /** @internal */
    constructor(cpp: CppWorld, bounds: NavBounds, options?: NavGridOptions);
    /** Re-fetches the views when a buffer moved or the heap grew (a detached view has length 0). */
    private sync;
    /** Cell index of a point, or -1 outside the bounds (row-major, like g3e-ai NavGrid.indexOf). */
    indexOf(p: NavVec2): number;
    /** A static box obstacle (rasterised natively, same rules as g3e-ai NavGrid). */
    addBox(b: {
        x: number;
        y: number;
        w: number;
        h: number;
        angle?: number;
    }): void;
    /** A static disc obstacle; `keepOut` adds inflation beyond the clearance. */
    addDisc(d: {
        x: number;
        y: number;
        r: number;
        keepOut?: number;
    }): void;
    /**
     * The base layer (1 = blocked): edge margin, static shapes, and anything you write here. After writing,
     * call commitBase(). Re-read it after other world calls (heap growth replaces the view).
     */
    get base(): Uint8Array;
    /** Applies cells written to `base` (a cell rectangle, inclusive; default all) at the next sync. */
    commitBase(c0?: number, r0?: number, c1?: number, r1?: number): void;
    /** Copies a whole static mask (cols * rows, 1 = blocked) into the base layer, e.g. a JS NavGrid's `blocked`. */
    setStaticMask(mask: ArrayLike<number>): void;
    /** Replaces the row-major traversal cost multipliers for all modes (finite and at least 1). Pass null to clear them. */
    setTerrainWeights(weights: ArrayLike<number> | null): void;
    /** What A* treats as static (base + tracked fixtures), as of the last sync. */
    get blocked(): Uint8Array;
    /** Applies tracked-fixture moves, terrain edits, and base changes now (findPaths does this itself). */
    syncStatic(): void;
    /**
     * Physics-world obstacles: fixtures whose categoryBits & mask != 0 block their cells (inflated by the
     * clearance). The step only notes which of them moved; cells and hierarchy update at the next findPaths.
     * 0 turns tracking off. Sensors are skipped unless `sensors` is true.
     */
    track(mask: number, opts?: {
        sensors?: boolean;
    }): void;
    private writeDiscs;
    /** Replaces the moving obstacles (and drops pushed layers). Same semantics as g3e-ai NavGrid.setDynamicObstacles. */
    setDynamicObstacles(discs: readonly NavDisc[]): void;
    /** Adds a layer of moving obstacles that popDynamicObstacles() takes off again (last in, first out). */
    pushDynamicObstacles(discs: readonly NavDisc[]): void;
    popDynamicObstacles(): void;
    get dynamicLayers(): number;
    private dropPendingIfOverwritten;
    /** Builds the hierarchical planner (HPA*) over the static cells; rebuilt in part when they change. */
    buildHierarchy(opts?: {
        cluster?: number;
        wideEntrance?: number;
    }): void;
    /** Entrance nodes / directed edges of the hierarchy (0 before buildHierarchy). */
    get hierarchyStats(): {
        nodes: number;
        edges: number;
    };
    /**
     * Queues a path request; nothing crosses into WASM until findPaths(). `id` comes back with the result.
     * Unfinished requests carry over to the next findPaths.
     */
    request(id: number, from: NavVec2, to: NavVec2, opts?: NavRequestOptions): void;
    /** Requests queued in WASM (started or waiting), not counting ones staged since the last findPaths. */
    get queued(): number;
    /** Nodes expanded by the last findPaths / findPath call. */
    get lastExpanded(): number;
    /**
     * Runs queued requests (oldest first) within `budget` A* node expansions, in one WASM call. Each request
     * gets at least `minSlice` nodes even once the budget is spent (0: requests past the budget wait).
     * Returns how many finished; read them with results() or the raw `out` view.
     */
    findPathsRaw(budget: number, minSlice?: number): number;
    /** findPathsRaw, then the finished requests as objects. */
    findPaths(budget: number, minSlice?: number): NavPathResult[];
    /** One path right now (its own WASM call; does not touch the queue). */
    findPath(from: NavVec2, to: NavVec2, opts?: {
        mode?: number;
        maxExpanded?: number;
    }): NavPathResult;
    /**
     * Results of the last call as a raw view: out[0] = count, then per result
     * [id, status, expanded, length, nPoints, x0, y0, x1, y1, ...]. Valid until the next nav call.
     */
    get out(): Float64Array;
    results(): NavPathResult[];
    /** Drops a queued request (no result is reported for it). */
    cancel(id: number): void;
    /** Drops every queued request. */
    clearRequests(): void;
    /** Frees the grid. */
    destroy(): void;
}
