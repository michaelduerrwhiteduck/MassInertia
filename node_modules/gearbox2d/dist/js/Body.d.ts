import { type BuoyancyOptions, type Submersion } from "./Buoyancy.js";
import { type AerodynamicsOptions } from "./Aerodynamics.js";
import type { World, Joint } from "./world.js";
import { Fixture } from "./Fixture.js";
import type { BodyOptions, FixtureOptions } from "./types.js";
export declare class Body {
    _externalId: number | undefined;
    internalId: number;
    index: number;
    world: World;
    fixtures: Fixture[];
    joints: Joint[];
    color?: string;
    private floats;
    private ints;
    constructor(index: number, world: World, internalId: number, externalId: number | undefined);
    get id(): number;
    /** @internal Create a new body (handles WASM object creation and initial fixtures) */
    static create(world: World, internalId: number, externalId: number | undefined, options: BodyOptions): Body;
    private get cppBody();
    createFixture(options: FixtureOptions | FixtureOptions[]): Fixture | Fixture[];
    get type(): number;
    get flags(): number;
    get isSleeping(): boolean;
    get wantsEvents(): boolean;
    set wantsEvents(v: boolean);
    get x(): number;
    set x(v: number);
    get y(): number;
    set y(v: number);
    get r(): number;
    set r(v: number);
    get vx(): number;
    set vx(v: number);
    get vy(): number;
    set vy(v: number);
    get rs(): number;
    set rs(v: number);
    get mass(): number;
    set mass(v: number);
    get gScale(): number;
    set gScale(v: number);
    get linearDamping(): number;
    set linearDamping(v: number);
    /** Mark cached drag geometry dirty after direct fixture-buffer edits. */
    invalidateAerodynamicGeometry(): void;
    /** Replace the aerodynamic definition, or restore linear damping with false. */
    setAerodynamics(options: boolean | AerodynamicsOptions): void;
    private assertLiveBuoyancyBody;
    setBuoyancy(options?: true | BuoyancyOptions): void;
    clearBuoyancy(): void;
    get submersion(): Submersion;
    get angularDamping(): number;
    set angularDamping(v: number);
    get canSleep(): boolean;
    set canSleep(v: boolean);
    get sleepTimeRequired(): number;
    set sleepTimeRequired(v: number);
    get prevX(): number;
    get prevY(): number;
    get prevR(): number;
    get fx(): number;
    get fy(): number;
    get ix(): number;
    get iy(): number;
    get nfx(): number;
    get nfy(): number;
    get nix(): number;
    get niy(): number;
    get ia(): number;
    get nia(): number;
    recomputeMassProperties(): void;
    wakeUp(): void;
    sleep(): void;
    forceWakeUp(): void;
    applyForce(x: number, y: number): void;
    applyImpulse(x: number, y: number, px?: number, py?: number): void;
    applyAngularImpulse(torque: number): void;
    localToWorld(localPoint: {
        x: number;
        y: number;
    }): {
        x: number;
        y: number;
    };
    worldToLocal(worldPoint: {
        x: number;
        y: number;
    }): {
        x: number;
        y: number;
    };
    getMemoryUsage(): number;
}
