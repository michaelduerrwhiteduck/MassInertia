export declare const MAX_BODIES = 10000;
export declare const MAX_FIXTURES = 10000;
export declare const BODY_SIZE_I = 4;
export declare const BODY_ID_OFFSET = 0;
export declare const BODY_TYPE_OFFSET = 1;
export declare const BODY_FLAGS_OFFSET = 2;
export declare const BODY_FIXTURE_COUNT_OFFSET = 3;
export declare const BODY_SIZE_F = 34;
export declare const BODY_X_OFFSET = 0;
export declare const BODY_Y_OFFSET = 1;
export declare const BODY_R_OFFSET = 2;
export declare const BODY_VX_OFFSET = 3;
export declare const BODY_VY_OFFSET = 4;
export declare const BODY_RS_OFFSET = 5;
export declare const BODY_MASS_OFFSET = 6;
export declare const BODY_INV_MASS_OFFSET = 7;
export declare const BODY_G_SCALE_OFFSET = 8;
export declare const BODY_DAMPING_OFFSET = 9;
export declare const BODY_ANGULAR_DAMPING_OFFSET = 10;
export declare const BODY_FX_OFFSET = 11;
export declare const BODY_FY_OFFSET = 12;
export declare const BODY_IX_OFFSET = 13;
export declare const BODY_IY_OFFSET = 14;
export declare const BODY_IA_OFFSET = 15;
export declare const BODY_NFX_OFFSET = 16;
export declare const BODY_NFY_OFFSET = 17;
export declare const BODY_NIX_OFFSET = 18;
export declare const BODY_NIY_OFFSET = 19;
export declare const BODY_NIA_OFFSET = 20;
export declare const BODY_INV_INERTIA_OFFSET = 21;
export declare const BODY_PREV_X_OFFSET = 22;
export declare const BODY_PREV_Y_OFFSET = 23;
export declare const BODY_PREV_R_OFFSET = 24;
export declare const BODY_SLEEP_TIMER_OFFSET = 25;
export declare const BODY_ERR_ACC_X_OFFSET = 26;
export declare const BODY_ERR_ACC_Y_OFFSET = 27;
export declare const BODY_ERR_ACC_R_OFFSET = 28;
export declare const BODY_FORCE_VX_OFFSET = 29;
export declare const BODY_FORCE_VY_OFFSET = 30;
export declare const BODY_LAST_X_OFFSET = 31;
export declare const BODY_LAST_Y_OFFSET = 32;
export declare const BODY_LAST_R_OFFSET = 33;
export declare const FIXTURE_SIZE_I = 6;
export declare const FIXTURE_ID_OFFSET = 0;
export declare const FIXTURE_BODY_INDEX_OFFSET = 1;
export declare const FIXTURE_SHAPE_OFFSET = 2;
export declare const FIXTURE_CATEGORY_BITS_OFFSET = 3;
export declare const FIXTURE_MASK_BITS_OFFSET = 4;
export declare const FIXTURE_FLAGS_OFFSET = 5;
export declare const FIXTURE_SIZE_F = 64;
export declare const FIXTURE_LOCAL_X_OFFSET = 0;
export declare const FIXTURE_LOCAL_Y_OFFSET = 1;
export declare const FIXTURE_LOCAL_R_OFFSET = 2;
export declare const FIXTURE_RADIUS_OFFSET = 3;
export declare const FIXTURE_WIDTH_OFFSET = 3;
export declare const FIXTURE_HEIGHT_OFFSET = 4;
export declare const FIXTURE_RESTITUTION_OFFSET = 5;
export declare const FIXTURE_S_FRICTION_OFFSET = 6;
export declare const FIXTURE_K_FRICTION_OFFSET = 7;
export declare const FIXTURE_AX1_OFFSET = 8;
export declare const FIXTURE_AY1_OFFSET = 9;
export declare const FIXTURE_AX2_OFFSET = 10;
export declare const FIXTURE_AY2_OFFSET = 11;
export declare const FIXTURE_MAX_EXTENT_OFFSET = 12;
export declare const FIXTURE_DENSITY_OFFSET = 13;
export declare const FIXTURE_VERTEX_COUNT_OFFSET = 14;
export declare const FIXTURE_VERTEX_START_OFFSET = 16;
export declare const FIXTURE_WORLD_VERTEX_START_OFFSET = 32;
export declare const FIXTURE_WORLD_NORMAL_START_OFFSET = 48;
export declare const HAS_AABB_COLLISION = 1;
export declare const HAS_PHYSICAL_COLLISION = 2;
export declare const IS_SLEEPING = 4;
export declare const HAS_FIXED_MASS = 8;
export declare const HAS_AERODYNAMICS = 32;
export declare const WANTS_EVENTS = 16;
export declare const EVENT_TYPES: {
    COLLISION_START: number;
    COLLISION_END: number;
    SLEEP: number;
    WAKE: number;
};
export declare const SHAPES: {
    POINT: number;
    CIRCLE: number;
    AABB: number;
    BOX: number;
    ELLIPSE: number;
    CAPSULE: number;
    POLYGON: number;
};
export declare const BODY_TYPES: {
    DYNAMIC_OBJECT: number;
    FIXED_OBJECT: number;
    KINEMATIC_OBJECT: number;
};
export declare const FIXTURE_FLAGS: {
    IS_SENSOR: number;
    WANTS_EVENTS: number;
    /** Opt-in sensor-vs-sensor contacts (both sensors need it). */
    SENSOR_CONTACTS: number;
};
/** Flags for the low-level spatial queries (World.queryAABBRaw and friends). */
export declare const QUERY_FLAGS: {
    /** At most one hit per body. */
    UNIQUE_BODIES: number;
    /** Ignore sensor fixtures. */
    SKIP_SENSORS: number;
    /** Raycast: every hit sorted by fraction instead of the closest one. */
    RAY_ALL: number;
};
export declare const JOINT_TYPES: {
    HINGE: number;
    DISTANCE: number;
    SPRING: number;
    GEAR: number;
};
