// Browser-side Gearbox2D wrapper. Exposed as window.gPhysics so Blazor can
// invoke it via IJSRuntime. The gearbox2d module is resolved through the
// importmap declared in index.html.
//
// The game authors everything in pixels; Gearbox2D works in metres. This
// module owns the conversion (PIXELS_PER_METETER) and the fixed-step loop.
import gearbox from "gearbox2d";

const PIXELS_PER_METETER = 30;
const FIXED_STEP = 1 / 60;

const state = {
    ready: false,
    world: null,
    accumulator: 0,
    lastTime: -1,
    nextId: 1,
    // body id -> { shape, radius (m), width (m), height (m), vertices (m)[], isWall }
    bodyMeta: new Map(),
    // force field id -> ForceField instance
    forceFields: new Map(),
};

function allocId() {
    return state.nextId++;
}

const pxToM = (px) => px / PIXELS_PER_METETER;
const mToPx = (m) => m * PIXELS_PER_METETER;

async function initAsync() {
    if (state.ready) return;
    await gearbox.init();
    state.world = gearbox.createWorld();
    // Gravity is owned by the game layer (applied per-body in frameUpdate),
    // so keep the engine's own gravity at zero.
    state.world.setGravity(0, 0);
    state.ready = true;

    if (window.dotNetRef) {
        try {
            await window.dotNetRef.invokeMethodAsync("OnPhysicsReady");
        } catch {
            // The .NET side may not be listening yet; that's fine.
        }
    }
}

function ensureReady() {
    if (!state.ready) throw new Error("gearbox2d not initialised");
    return state.world;
}

// ---- Body creation -------------------------------------------------------

function baseBodyOptions(id, x, y, angle, type, mass) {
    const opts = {
        id,
        x: pxToM(x),
        y: pxToM(y),
        r: angle || 0,
        type,
        canSleep: false,
    };
    if (mass && mass > 0) opts.mass = mass;
    return opts;
}

function spawnCircle(x, y, radiusPx, mass) {
    const w = ensureReady();
    const id = allocId();
    const body = w.createBody({
        ...baseBodyOptions(id, x, y, 0, gearbox.bodyTypes.DYNAMIC_OBJECT, mass),
        shape: gearbox.shapes.CIRCLE,
        radius: pxToM(radiusPx),
        density: 1,
    });
    state.bodyMeta.set(id, { shape: "circle", radius: pxToM(radiusPx) });
    return id;
}

function spawnBox(x, y, wPx, hPx, mass, angle = 0) {
    const w = ensureReady();
    const id = allocId();
    w.createBody({
        ...baseBodyOptions(id, x, y, angle, gearbox.bodyTypes.DYNAMIC_OBJECT, mass),
        shape: gearbox.shapes.BOX,
        width: pxToM(wPx),
        height: pxToM(hPx),
        density: 1,
    });
    state.bodyMeta.set(id, { shape: "box", width: pxToM(wPx), height: pxToM(hPx) });
    return id;
}

// vertices: array of {x, y} in pixels, body-local (relative to the centre).
function spawnPolygon(x, y, verticesPx, mass, angle = 0) {
    const w = ensureReady();
    const id = allocId();
    const local = verticesPx.map((v) => ({ x: pxToM(v.x), y: pxToM(v.y) }));
    w.createBody({
        ...baseBodyOptions(id, x, y, angle, gearbox.bodyTypes.DYNAMIC_OBJECT, mass),
        shape: gearbox.shapes.POLYGON,
        vertices: local,
        density: 1,
    });
    state.bodyMeta.set(id, { shape: "polygon", vertices: local });
    return id;
}

function spawnWall(x, y, wPx, hPx) {
    const w = ensureReady();
    const id = allocId();
    w.createBody({
        ...baseBodyOptions(id, x, y, 0, gearbox.bodyTypes.FIXED_OBJECT, 0),
        shape: gearbox.shapes.BOX,
        width: pxToM(wPx),
        height: pxToM(hPx),
    });
    state.bodyMeta.set(id, { shape: "box", width: pxToM(wPx), height: pxToM(hPx), isWall: true });
    return id;
}

function removeBody(id) {
    const w = ensureReady();
    w.removeObject(id);
    state.bodyMeta.delete(id);
}

// ---- Per-body state ------------------------------------------------------

function setMass(id, mass) {
    const body = ensureReady().getBodyById(id);
    if (body) body.mass = mass;
}

function setPosition(id, x, y) {
    const body = ensureReady().getBodyById(id);
    if (!body) return;
    body.x = pxToM(x);
    body.y = pxToM(y);
}

function setVelocity(id, vx, vy) {
    const body = ensureReady().getBodyById(id);
    if (!body) return;
    body.vx = pxToM(vx);
    body.vy = pxToM(vy);
}

function setCircleRadius(id, radiusPx) {
    const body = ensureReady().getBodyById(id);
    if (!body) return;
    const fixture = body.fixtures[0];
    if (fixture) fixture.radius = pxToM(radiusPx);
}

function applyForce(id, fx, fy) {
    const body = ensureReady().getBodyById(id);
    if (!body) return;
    // Force is in game pixels per second squared; convert to Newtons-ish by
    // scaling through the pixel ratio.
    body.applyForce(pxToM(fx) * 0.02, pxToM(fy) * 0.02);
}

function applyImpulse(id, ix, iy) {
    const body = ensureReady().getBodyById(id);
    if (!body) return;
    body.applyImpulse(pxToM(ix) * 0.02, pxToM(iy) * 0.02);
}

// ---- Joints --------------------------------------------------------------

function createDistanceJoint(idA, idB, lengthPx) {
    const w = ensureReady();
    const a = w.getBodyById(idA);
    const b = w.getBodyById(idB);
    if (!a || !b) return -1;
    const j = w.createDistanceJoint(a, b, {
        id: allocId(),
        anchorA: { x: 0, y: 0 },
        anchorB: { x: 0, y: 0 },
        length: pxToM(lengthPx),
    });
    return j.id ?? -1;
}

function createHingeJoint(idA, idB, anchorX, anchorY) {
    const w = ensureReady();
    const a = w.getBodyById(idA);
    const b = w.getBodyById(idB);
    if (!a || !b) return -1;
    const j = w.createHingeJoint(a, b, {
        id: allocId(),
        worldAnchor: { x: pxToM(anchorX), y: pxToM(anchorY) },
    });
    return j.id ?? -1;
}

function createSpringJoint(idA, idB, lengthPx, frequencyHz, dampingRatio) {
    const w = ensureReady();
    const a = w.getBodyById(idA);
    const b = w.getBodyById(idB);
    if (!a || !b) return -1;
    const j = w.createSpringJoint(a, b, {
        id: allocId(),
        anchorA: { x: 0, y: 0 },
        anchorB: { x: 0, y: 0 },
        length: pxToM(lengthPx),
        frequencyHz,
        dampingRatio,
    });
    return j.id ?? -1;
}

function removeJoint(id) {
    ensureReady().removeJoint(id);
}

// ---- Force fields (propulsion) ------------------------------------------

function createForceField(centerX, centerY, radiusPx, forceX, forceY) {
    const w = ensureReady();
    const id = allocId();
    const field = w.createForceField({
        region: {
            shape: "circle",
            x: pxToM(centerX),
            y: pxToM(centerY),
            radius: pxToM(radiusPx),
        },
        force: { x: forceX, y: forceY },
    });
    state.forceFields.set(id, field);
    return id;
}

function updateForceField(id, centerX, centerY, radiusPx, forceX, forceY) {
    const field = state.forceFields.get(id);
    if (!field) return;
    field.update({
        region: {
            shape: "circle",
            x: pxToM(centerX),
            y: pxToM(centerY),
            radius: pxToM(radiusPx),
        },
        force: { x: forceX, y: forceY },
    });
}

function removeForceField(id) {
    const field = state.forceFields.get(id);
    if (field) {
        field.remove();
        state.forceFields.delete(id);
    }
}

// ---- Simulation ----------------------------------------------------------

function setGravity(gx, gy) {
    ensureReady().setGravity(pxToM(gx), pxToM(gy));
}

function resize(widthPx, heightPx) {
    state.viewportWidth = widthPx;
    state.viewportHeight = heightPx;
}

// Apply the game-layer forces to each body's velocity, in metres, scaled by
// inverse mass so heavy bodies resist gravity and repulsion (the "mass /
// inertia" mechanic). Called just before step().
function frameUpdate(dt, gravityX, gravityY, repel, mouseX, mouseY, reach, repelStrength, grabbedId) {
    const w = ensureReady();
    const gx = pxToM(gravityX);
    const gy = pxToM(gravityY);
    const reachM = pxToM(reach);
    const repelM = pxToM(repelStrength);
    const mx = pxToM(mouseX);
    const my = pxToM(mouseY);

    w.iterateBodies((body) => {
        if (body.id === grabbedId) {
            // Pinned to the cursor, standing still.
            body.x = mx;
            body.y = my;
            body.vx = 0;
            body.vy = 0;
            return;
        }

        const invMass = body.invMass;
        let vx = body.vx;
        let vy = body.vy;

        // Gravity: acceleration = force / mass.
        vx += gx * invMass * dt;
        vy += gy * invMass * dt;

        // Mouse repulsion: push bodies away from the cursor, falling off with
        // distance and scaled by inverse mass.
        if (repel) {
            const dx = body.x - mx;
            const dy = body.y - my;
            const dist = Math.hypot(dx, dy);
            if (dist > 1e-4 && dist < reachM) {
                const falloff = 1 - dist / reachM;
                const force = repelM * falloff * invMass;
                vx += (dx / dist) * force * dt;
                vy += (dy / dist) * force * dt;
            }
        }

        // Gentle damping so stray impulses decay.
        vx *= 0.995;
        vy *= 0.995;

        body.vx = vx;
        body.vy = vy;
    });
}

function step() {
    const w = ensureReady();
    w.step();
}

function clear() {
    const w = ensureReady();
    w.clear();
    state.bodyMeta.clear();
    state.forceFields.clear();
}

// ---- Snapshot for the renderer ------------------------------------------

function worldVertices(body, localVerts) {
    // Transform body-local vertices (metres) into world space (pixels).
    const out = new Array(localVerts.length);
    for (let i = 0; i < localVerts.length; i++) {
        const wp = body.localToWorld(localVerts[i]);
        out[i] = { x: mToPx(wp.x), y: mToPx(wp.y) };
    }
    return out;
}

function readSnapshot() {
    const w = ensureReady();
    const out = [];
    w.iterateBodies((body) => {
        const meta = state.bodyMeta.get(body.id);
        if (!meta || meta.isWall) return;

        const snap = {
            id: body.id,
            x: mToPx(body.x),
            y: mToPx(body.y),
            angle: body.r ?? 0,
            mass: body.mass ?? 0,
            shape: meta.shape,
            radius: 0,
            vertices: null,
        };

        if (meta.shape === "circle") {
            snap.radius = mToPx(meta.radius ?? 0);
        } else if (meta.shape === "box") {
            const hw = (meta.width ?? 0) * 0.5;
            const hh = (meta.height ?? 0) * 0.5;
            snap.vertices = worldVertices(body, [
                { x: -hw, y: -hh },
                { x: hw, y: -hh },
                { x: hw, y: hh },
                { x: -hw, y: hh },
            ]);
        } else if (meta.shape === "polygon" && meta.vertices) {
            snap.vertices = worldVertices(body, meta.vertices);
        }

        out.push(snap);
    });
    return out;
}

// ---- Public surface ------------------------------------------------------

window.gPhysics = {
    initAsync,
    spawnCircle,
    spawnBox,
    spawnPolygon,
    spawnWall,
    removeBody,
    setMass,
    setPosition,
    setVelocity,
    setCircleRadius,
    applyForce,
    applyImpulse,
    createDistanceJoint,
    createHingeJoint,
    createSpringJoint,
    removeJoint,
    createForceField,
    updateForceField,
    removeForceField,
    setGravity,
    resize,
    frameUpdate,
    step,
    clear,
    readSnapshot,
    get ready() {
        return state.ready;
    },
    get pixelsPerMeter() {
        return PIXELS_PER_METETER;
    },
};

// The C# side registers a DotNet reference so this module can signal that the
// WASM engine has finished loading.
window.setDotNetRef = (ref) => {
    window.dotNetRef = ref;
};