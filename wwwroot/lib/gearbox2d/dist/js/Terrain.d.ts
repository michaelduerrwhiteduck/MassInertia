import { Body } from "./Body.js";
import { Fixture } from "./Fixture.js";
import type { BodyOptions } from "./types.js";
import type { World } from "./world.js";
export interface TerrainPoint {
    x: number;
    y: number;
}
/** [previous contour vertex, start, end, next contour vertex], solid to the left. */
export type TerrainFace = readonly [TerrainPoint, TerrainPoint, TerrainPoint, TerrainPoint];
export interface TerrainPiece {
    id: number;
    vertices: readonly [TerrainPoint, TerrainPoint, TerrainPoint];
    exteriorFaces: readonly TerrainFace[];
}
export type TerrainOptions = Pick<BodyOptions, "id" | "x" | "y" | "r">;
export interface TerrainEdits {
    upsert?: readonly TerrainPiece[];
    remove?: readonly number[];
}
/** Editable fixed terrain. Coordinates are in metres in the owning body's frame. */
export declare class Terrain {
    private readonly world;
    readonly body: Body;
    private readonly pieces;
    private readonly positions;
    /** @internal Use World.createTerrain(). */
    constructor(world: World, options?: TerrainOptions);
    getFixture(id: number): Fixture | undefined;
    private get live();
    /** Apply between steps. A missing removal is harmless. Each ID may occur once per batch. */
    applyEdits({ upsert, remove }: TerrainEdits): void;
    private removePiece;
    destroy(): void;
}
