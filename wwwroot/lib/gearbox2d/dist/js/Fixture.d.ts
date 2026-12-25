import type { Body } from "./Body.js";
import type { FixtureOptions } from "./types.js";
export declare class Fixture {
    body: Body;
    _externalId: number | undefined;
    /** @internal Internal sub-fixtures for concave polygons */
    subFixtures: {
        id: number;
        index: number;
    }[];
    private floats;
    private ints;
    constructor(index: number, body: Body, internalId: number, externalId: number | undefined);
    /** @internal Create a new fixture (handles decomposition and WASM object creation) */
    static create(body: Body, options: FixtureOptions): Fixture;
    private static getFixturePieces;
    /** The primary sub-fixture ID (used as the user-facing ID) */
    get id(): number;
    get internalId(): number;
    /** The primary sub-fixture index in the data buffers */
    get index(): number;
    /** @internal Updates the index of a specific sub-fixture */
    updateSubIndex(id: number, index: number): void;
    private forEachSubFixture;
    private setAllFloats;
    get shape(): number;
    get categoryBits(): number;
    get maskBits(): number;
    get flags(): number;
    get hasPhysicalCollision(): boolean;
    get hasAabbCollision(): boolean;
    get isSensor(): boolean;
    set isSensor(v: boolean);
    /** Sensor-vs-sensor contacts: two sensors report contacts only when both have this on. */
    get sensorContacts(): boolean;
    set sensorContacts(v: boolean);
    get wantsEvents(): boolean;
    set wantsEvents(v: boolean);
    get localX(): number;
    get localY(): number;
    get localR(): number;
    get radius(): number;
    set radius(v: number);
    get width(): number;
    set width(v: number);
    get height(): number;
    set height(v: number);
    get restitution(): number;
    set restitution(v: number);
    get staticFriction(): number;
    set staticFriction(v: number);
    get kineticFriction(): number;
    set kineticFriction(v: number);
    get ax1(): number;
    get ay1(): number;
    get ax2(): number;
    get ay2(): number;
    get maxExtent(): number;
    get density(): number;
    set density(v: number);
    /** @internal Returns vertices for all internal sub-fixtures for debugging/rendering */
    get debugVertices(): {
        x: number;
        y: number;
    }[][];
    get vertexCount(): number;
    get vertices(): {
        x: number;
        y: number;
    }[];
    getMemoryUsage(): number;
}
