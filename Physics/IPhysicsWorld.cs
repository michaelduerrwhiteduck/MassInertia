namespace MassInertia.Physics;

/// <summary>
/// Engine-agnostic view of the 2D physics world. The game talks to this instead
/// of any concrete engine, so the underlying simulator (Gearbox2D today) can be
/// swapped later without touching <see cref="Services.Game"/> or rendering.
///
/// All distances are expressed in game pixels and angles in radians; the concrete
/// implementation is responsible for converting to whatever unit its engine wants.
/// </summary>
public interface IPhysicsWorld
{
    /// <summary>True once the engine has finished loading (e.g. WebAssembly ready).</summary>
    bool IsReady { get; }

    /// <summary>Boot the engine. Safe to call more than once.</summary>
    ValueTask InitAsync();

    // ---- Body lifecycle ---------------------------------------------------

    /// <summary>Create a dynamic circle. Returns the engine-assigned body id.</summary>
    ValueTask<int> SpawnCircleAsync(double x, double y, double radius, double mass);

    /// <summary>Create a dynamic box (optionally rotated by <paramref name="angle"/>).</summary>
    ValueTask<int> SpawnBoxAsync(double x, double y, double width, double height, double mass, double angle);

    /// <summary>Create a dynamic polygon from body-local vertices (pixels).</summary>
    ValueTask<int> SpawnPolygonAsync(double x, double y, Vec2[] vertices, double mass, double angle);

    /// <summary>Create a non-moving wall/fixture that collides but never moves.</summary>
    ValueTask<int> SpawnWallAsync(double x, double y, double width, double height);

    ValueTask RemoveBodyAsync(int id);

    // ---- Per-body state ---------------------------------------------------

    ValueTask SetMassAsync(int id, double mass);
    ValueTask SetPositionAsync(int id, double x, double y);
    /// <summary>Rescale a circle body's fixture radius (game pixels).</summary>
    ValueTask SetCircleRadiusAsync(int id, double radius);
    ValueTask SetVelocityAsync(int id, double vx, double vy);
    ValueTask ApplyForceAsync(int id, double fx, double fy);
    ValueTask ApplyImpulseAsync(int id, double ix, double iy);

    // ---- Joints -----------------------------------------------------------

    /// <summary>Rigid distance constraint (a rod) between two body centres.</summary>
    ValueTask<int> CreateDistanceJointAsync(int a, int b, double length);

    /// <summary>Rigid hinge/pivot constraint about a world point.</summary>
    ValueTask<int> CreateHingeJointAsync(int a, int b, double anchorX, double anchorY);

    /// <summary>Elastic spring (mass-spring-damper) between two body centres.</summary>
    ValueTask<int> CreateSpringJointAsync(int a, int b, double length, double frequencyHz, double dampingRatio);

    ValueTask RemoveJointAsync(int id);

    // ---- Force fields (propulsion) ---------------------------------------

    ValueTask<int> CreateForceFieldAsync(double x, double y, double radius, double fx, double fy);
    ValueTask UpdateForceFieldAsync(int id, double x, double y, double radius, double fx, double fy);
    ValueTask RemoveForceFieldAsync(int id);

    // ---- World ------------------------------------------------------------

    /// <summary>Set gravity in game pixels per second squared.</summary>
    ValueTask SetGravityAsync(double x, double y);

    /// <summary>
    /// Apply this frame's game-layer forces — gravity scaled by inverse mass,
    /// radial mouse repulsion, velocity damping and pinning the grabbed body to
    /// the cursor — directly to each body's velocity, just before the step.
    /// </summary>
    ValueTask FrameUpdateAsync(double dt, double gravityX, double gravityY, bool repel, double mouseX, double mouseY, double reach, double repelStrength, int grabbedId);

    /// <summary>Advance the simulation by one fixed step.</summary>
    ValueTask StepAsync();

    /// <summary>Remove every body, joint and force field.</summary>
    ValueTask ClearAsync();

    /// <summary>Read every body's current state for rendering.</summary>
    Task<IReadOnlyList<BodySnapshot>> ReadSnapshotAsync();
}