import type { World } from "./world.js";
import type { Body } from "./Body.js";
import type { CppJoint } from "./wasm-types.js";
declare abstract class JointBase {
    abstract readonly type: number;
    internalId: number;
    _externalId: number | undefined;
    world: World;
    bodyA: Body;
    bodyB: Body;
    constructor(internalId: number, world: World, bodyA: Body, bodyB: Body, externalId: number | undefined);
    get id(): number;
    getConnectedBodies(): Body[];
    protected get cppJoint(): CppJoint | null;
    get reactionForce(): {
        x: number;
        y: number;
    };
    get reactionTorque(): number;
    get localAnchorA(): {
        x: number;
        y: number;
    };
    set localAnchorA(v: {
        x: number;
        y: number;
    });
    get localAnchorB(): {
        x: number;
        y: number;
    };
    set localAnchorB(v: {
        x: number;
        y: number;
    });
    getMemoryUsage(): number;
}
export declare class HingeJoint extends JointBase {
    readonly type: number;
    constructor(internalId: number, world: World, bodyA: Body, bodyB: Body, localAnchorA: {
        x: number;
        y: number;
    }, localAnchorB: {
        x: number;
        y: number;
    }, externalId?: number);
}
export declare class DistanceJoint extends JointBase {
    readonly type: number;
    constructor(internalId: number, world: World, bodyA: Body, bodyB: Body, localAnchorA: {
        x: number;
        y: number;
    }, localAnchorB: {
        x: number;
        y: number;
    }, length: number, externalId?: number);
    get length(): number;
    set length(v: number);
}
export declare class SpringJoint extends JointBase {
    readonly type: number;
    constructor(internalId: number, world: World, bodyA: Body, bodyB: Body, localAnchorA: {
        x: number;
        y: number;
    }, localAnchorB: {
        x: number;
        y: number;
    }, length: number, frequencyHz: number, dampingRatio: number, externalId?: number);
    get length(): number;
    set length(v: number);
    get frequencyHz(): number;
    set frequencyHz(v: number);
    get dampingRatio(): number;
    set dampingRatio(v: number);
}
export declare class GearJoint extends JointBase {
    readonly type: number;
    joint1: HingeJoint;
    joint2: HingeJoint;
    constructor(internalId: number, world: World, joint1: HingeJoint, joint2: HingeJoint, ratio: number, externalId?: number);
    getConnectedBodies(): Body[];
    get reactionForce(): {
        x: number;
        y: number;
    };
    get reactionTorque(): number;
    get ratio(): number;
    set ratio(v: number);
    getMemoryUsage(): number;
}
export {};
