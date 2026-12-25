using Microsoft.JSInterop;

namespace MassInertia.Physics;

/// <summary>
/// <see cref="IPhysicsWorld"/> backed by Gearbox2D running in the browser through
/// the <c>window.gPhysics</c> JavaScript wrapper. Every call is a thin
/// <see cref="IJSRuntime"/> invocation; the engine does the unit conversion
/// (pixels &rarr; metres) on the JS side.
/// </summary>
public sealed class GearboxPhysicsWorld : IPhysicsWorld
{
    private readonly IJSRuntime _js;

    public GearboxPhysicsWorld(IJSRuntime js) => _js = js;

    /// <summary>Set by the JS side once the WASM engine has finished loading.</summary>
    public bool IsReady { get; internal set; }

    public ValueTask InitAsync() => _js.InvokeVoidAsync("gPhysics.initAsync");

    // ---- Body lifecycle ---------------------------------------------------

    public ValueTask<int> SpawnCircleAsync(double x, double y, double radius, double mass)
        => _js.InvokeAsync<int>("gPhysics.spawnCircle", x, y, radius, mass);

    public ValueTask<int> SpawnBoxAsync(double x, double y, double width, double height, double mass, double angle)
        => _js.InvokeAsync<int>("gPhysics.spawnBox", x, y, width, height, mass, angle);

    public ValueTask<int> SpawnPolygonAsync(double x, double y, Vec2[] vertices, double mass, double angle)
    {
        // Flatten to the {x, y}[] shape the JS wrapper expects.
        var pts = new PointDto[vertices.Length];
        for (var i = 0; i < vertices.Length; i++)
            pts[i] = new PointDto { X = vertices[i].X, Y = vertices[i].Y };
        return _js.InvokeAsync<int>("gPhysics.spawnPolygon", x, y, pts, mass, angle);
    }

    public ValueTask<int> SpawnWallAsync(double x, double y, double width, double height)
        => _js.InvokeAsync<int>("gPhysics.spawnWall", x, y, width, height);

    public ValueTask RemoveBodyAsync(int id) => _js.InvokeVoidAsync("gPhysics.removeBody", id);

    // ---- Per-body state ---------------------------------------------------

    public ValueTask SetMassAsync(int id, double mass) => _js.InvokeVoidAsync("gPhysics.setMass", id, mass);
    public ValueTask SetPositionAsync(int id, double x, double y) => _js.InvokeVoidAsync("gPhysics.setPosition", id, x, y);
    public ValueTask SetCircleRadiusAsync(int id, double radius) => _js.InvokeVoidAsync("gPhysics.setCircleRadius", id, radius);
    public ValueTask SetVelocityAsync(int id, double vx, double vy) => _js.InvokeVoidAsync("gPhysics.setVelocity", id, vx, vy);
    public ValueTask ApplyForceAsync(int id, double fx, double fy) => _js.InvokeVoidAsync("gPhysics.applyForce", id, fx, fy);
    public ValueTask ApplyImpulseAsync(int id, double ix, double iy) => _js.InvokeVoidAsync("gPhysics.applyImpulse", id, ix, iy);

    // ---- Joints -----------------------------------------------------------

    public ValueTask<int> CreateDistanceJointAsync(int a, int b, double length)
        => _js.InvokeAsync<int>("gPhysics.createDistanceJoint", a, b, length);

    public ValueTask<int> CreateHingeJointAsync(int a, int b, double anchorX, double anchorY)
        => _js.InvokeAsync<int>("gPhysics.createHingeJoint", a, b, anchorX, anchorY);

    public ValueTask<int> CreateSpringJointAsync(int a, int b, double length, double frequencyHz, double dampingRatio)
        => _js.InvokeAsync<int>("gPhysics.createSpringJoint", a, b, length, frequencyHz, dampingRatio);

    public ValueTask RemoveJointAsync(int id) => _js.InvokeVoidAsync("gPhysics.removeJoint", id);

    // ---- Force fields -----------------------------------------------------

    public ValueTask<int> CreateForceFieldAsync(double x, double y, double radius, double fx, double fy)
        => _js.InvokeAsync<int>("gPhysics.createForceField", x, y, radius, fx, fy);

    public ValueTask UpdateForceFieldAsync(int id, double x, double y, double radius, double fx, double fy)
        => _js.InvokeVoidAsync("gPhysics.updateForceField", id, x, y, radius, fx, fy);

    public ValueTask RemoveForceFieldAsync(int id) => _js.InvokeVoidAsync("gPhysics.removeForceField", id);

    // ---- World ------------------------------------------------------------

    public ValueTask SetGravityAsync(double x, double y) => _js.InvokeVoidAsync("gPhysics.setGravity", x, y);

    public ValueTask FrameUpdateAsync(double dt, double gravityX, double gravityY, bool repel, double mouseX, double mouseY, double reach, double repelStrength, int grabbedId)
        => _js.InvokeVoidAsync("gPhysics.frameUpdate", dt, gravityX, gravityY, repel, mouseX, mouseY, reach, repelStrength, grabbedId);

    public ValueTask StepAsync() => _js.InvokeVoidAsync("gPhysics.step");

    public ValueTask ClearAsync() => _js.InvokeVoidAsync("gPhysics.clear");

    public async Task<IReadOnlyList<BodySnapshot>> ReadSnapshotAsync()
    {
        var snapshot = await _js.InvokeAsync<BodySnapshot[]>("gPhysics.readSnapshot");
        return snapshot;
    }
}