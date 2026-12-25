import { JOINT_TYPES } from "./constants.js";
import { JS_OVERHEAD } from "./MemoryEstimator.js";
class JointBase {
    constructor(internalId, world, bodyA, bodyB, externalId) {
        this.internalId = internalId;
        this._externalId = externalId;
        this.world = world;
        this.bodyA = bodyA;
        this.bodyB = bodyB;
        // Add to bodies' joints lists
        this.bodyA.joints.push(this);
        if (this.bodyA !== this.bodyB) {
            this.bodyB.joints.push(this);
        }
    }
    get id() {
        return this._externalId;
    }
    getConnectedBodies() {
        if (this.bodyA === this.bodyB) {
            return [this.bodyA];
        }
        return [this.bodyA, this.bodyB];
    }
    get cppJoint() {
        return this.world.world.getJoint(this.internalId);
    }
    get reactionForce() {
        var _a;
        const f = (_a = this.cppJoint) === null || _a === void 0 ? void 0 : _a.getReactionForce(this.world.invDt);
        return f ? { x: f.x, y: f.y } : { x: 0, y: 0 };
    }
    get reactionTorque() {
        var _a, _b;
        return (_b = (_a = this.cppJoint) === null || _a === void 0 ? void 0 : _a.getReactionTorque(this.world.invDt)) !== null && _b !== void 0 ? _b : 0;
    }
    get localAnchorA() {
        var _a, _b;
        return (_b = (_a = this.cppJoint) === null || _a === void 0 ? void 0 : _a.getLocalAnchorA()) !== null && _b !== void 0 ? _b : { x: 0, y: 0 };
    }
    set localAnchorA(v) {
        var _a;
        (_a = this.cppJoint) === null || _a === void 0 ? void 0 : _a.setLocalAnchorA(v);
    }
    get localAnchorB() {
        var _a, _b;
        return (_b = (_a = this.cppJoint) === null || _a === void 0 ? void 0 : _a.getLocalAnchorB()) !== null && _b !== void 0 ? _b : { x: 0, y: 0 };
    }
    set localAnchorB(v) {
        var _a;
        (_a = this.cppJoint) === null || _a === void 0 ? void 0 : _a.setLocalAnchorB(v);
    }
    getMemoryUsage() {
        return JS_OVERHEAD.OBJECT_BASE;
    }
}
export class HingeJoint extends JointBase {
    constructor(internalId, world, bodyA, bodyB, localAnchorA, localAnchorB, externalId) {
        super(internalId, world, bodyA, bodyB, externalId);
        this.type = JOINT_TYPES.HINGE;
        for (const b of this.getConnectedBodies()) {
            b.joints.push(this);
        }
    }
}
export class DistanceJoint extends JointBase {
    constructor(internalId, world, bodyA, bodyB, localAnchorA, localAnchorB, length, externalId) {
        super(internalId, world, bodyA, bodyB, externalId);
        this.type = JOINT_TYPES.DISTANCE;
        this.length = length;
        for (const b of this.getConnectedBodies()) {
            b.joints.push(this);
        }
    }
    get length() {
        var _a, _b;
        return (_b = (_a = this.cppJoint) === null || _a === void 0 ? void 0 : _a.getLength()) !== null && _b !== void 0 ? _b : 0;
    }
    set length(v) {
        var _a;
        (_a = this.cppJoint) === null || _a === void 0 ? void 0 : _a.setLength(v);
    }
}
export class SpringJoint extends JointBase {
    constructor(internalId, world, bodyA, bodyB, localAnchorA, localAnchorB, length, frequencyHz, dampingRatio, externalId) {
        super(internalId, world, bodyA, bodyB, externalId);
        this.type = JOINT_TYPES.SPRING;
        this.length = length;
        this.frequencyHz = frequencyHz;
        this.dampingRatio = dampingRatio;
        for (const b of this.getConnectedBodies()) {
            b.joints.push(this);
        }
    }
    get length() {
        var _a, _b;
        return (_b = (_a = this.cppJoint) === null || _a === void 0 ? void 0 : _a.getLength()) !== null && _b !== void 0 ? _b : 0;
    }
    set length(v) {
        var _a;
        (_a = this.cppJoint) === null || _a === void 0 ? void 0 : _a.setLength(v);
    }
    get frequencyHz() {
        var _a, _b;
        return (_b = (_a = this.cppJoint) === null || _a === void 0 ? void 0 : _a.getFrequencyHz()) !== null && _b !== void 0 ? _b : 0;
    }
    set frequencyHz(v) {
        var _a;
        (_a = this.cppJoint) === null || _a === void 0 ? void 0 : _a.setFrequencyHz(v);
    }
    get dampingRatio() {
        var _a, _b;
        return (_b = (_a = this.cppJoint) === null || _a === void 0 ? void 0 : _a.getDampingRatio()) !== null && _b !== void 0 ? _b : 0;
    }
    set dampingRatio(v) {
        var _a;
        (_a = this.cppJoint) === null || _a === void 0 ? void 0 : _a.setDampingRatio(v);
    }
}
export class GearJoint extends JointBase {
    constructor(internalId, world, joint1, joint2, ratio, externalId) {
        super(internalId, world, joint1.bodyB, joint2.bodyB, externalId);
        this.type = JOINT_TYPES.GEAR;
        this.joint1 = joint1;
        this.joint2 = joint2;
        this.ratio = ratio;
        for (const b of this.getConnectedBodies()) {
            b.joints.push(this);
        }
    }
    getConnectedBodies() {
        return [...new Set([this.joint1.bodyA, this.joint1.bodyB, this.joint2.bodyA, this.joint2.bodyB])];
    }
    get reactionForce() {
        return { x: 0, y: 0 };
    }
    get reactionTorque() {
        var _a, _b;
        return (_b = (_a = this.cppJoint) === null || _a === void 0 ? void 0 : _a.getReactionTorque(this.world.invDt)) !== null && _b !== void 0 ? _b : 0;
    }
    get ratio() {
        var _a, _b;
        return (_b = (_a = this.cppJoint) === null || _a === void 0 ? void 0 : _a.getRatio()) !== null && _b !== void 0 ? _b : 0;
    }
    set ratio(v) {
        var _a;
        (_a = this.cppJoint) === null || _a === void 0 ? void 0 : _a.setRatio(v);
    }
    getMemoryUsage() {
        return JS_OVERHEAD.OBJECT_BASE;
    }
}
//# sourceMappingURL=joints.js.map