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
    Task InitAsync();

    // ---- Body lifecycle ---------------------------------------------------

    /// <summary>Create a dynamic circle. Returns the engine-assigned body id.</summary>
    Task<int> SpawnCircleAsync(double x, double y, double radius, double mass);

    /// <summary>Create a dynamic box (optionally rotated by <paramref name="angle"/>).</summary>
    Task<int> SpawnBoxAsync(double x, double y, double width, double height, double mass, double angle);

    /// <summary>Create a dynamic polygon from body-local vertices (pixels).</summary>
    Task<int> SpawnPolygonAsync(double x, double y, Vec2[] vertices, double mass, double angle);

    /// <summary>Create a non-moving wall/fixture that collides but never moves.</summary>
    Task<int> SpawnWallAsync(double x, double y, double width, double height);

    Task RemoveBodyAsync(int id);

    // ---- Per-body state ---------------------------------------------------

    Task SetMassAsync(int id, double mass);
    Task SetPositionAsync(int id, double x, double y);
    /// <summary>Rescale a circle body's fixture radius (game pixels).</summary>
    Task SetCircleRadiusAsync(int id, double radius);
    Task SetVelocityAsync(int id, double vx, double vy);
    Task ApplyForceAsync(int id, double fx, double fy);
    Task ApplyImpulseAsync(int id, double ix, double iy);

    // ---- Joints -----------------------------------------------------------

    /// <summary>Rigid distance constraint (a rod) between two body centres.</summary>
    Task<int> CreateDistanceJointAsync(int a, int b, double length);

    /// <summary>Rigid hinge/pivot constraint about a world point.</summary>
    Task<int> CreateHingeJointAsync(int a, int b, double anchorX, double anchorY);

    /// <summary>Elastic spring (mass-spring-damper) between two body centres.</summary>
    Task<int> CreateSpringJointAsync(int a, int b, double length, double frequencyHz, double dampingRatio);

    Task RemoveJointAsync(int id);

    // ---- Force fields (propulsion) ---------------------------------------

    Task<int> CreateForceFieldAsync(double x, double y, double radius, double fx, double fy);
    Task UpdateForceFieldAsync(int id, double x, double y, double radius, double fx, double fy);
    Task RemoveForceFieldAsync(int id);

    // ---- World ------------------------------------------------------------

    /// <summary>Set gravity in game pixels per second squared.</summary>
    Task SetGravityAsync(double x, double y);

    /// <summary>
    /// Apply this frame's game-layer forces — gravity scaled by inverse mass,
    /// radial mouse repulsion, velocity damping and pinning the grabbed body to
    /// the cursor — directly to each body's velocity, just before the step.
    /// </summary>
    Task FrameUpdateAsync(double dt, double gravityX, double gravityY, bool repel, double mouseX, double mouseY, double reach, double repelStrength, int grabbedId);

    /// <summary>Advance the simulation by one fixed step.</summary>
    Task StepAsync();

    /// <summary>Remove every body, joint and force field.</summary>
    Task ClearAsync();

    /// <summary>Read every body's current state for rendering.</summary>
    Task<IReadOnlyList<BodySnapshot>> ReadSnapshotAsync();
}