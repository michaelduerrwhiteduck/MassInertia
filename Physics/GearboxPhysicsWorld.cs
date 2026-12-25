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

    public Task InitAsync() => _js.InvokeVoidAsync("gPhysics.initAsync");

    // ---- Body lifecycle ---------------------------------------------------

    public Task<int> SpawnCircleAsync(double x, double y, double radius, double mass)
        => _js.InvokeAsync<int>("gPhysics.spawnCircle", x, y, radius, mass);

    public Task<int> SpawnBoxAsync(double x, double y, double width, double height, double mass, double angle)
        => _js.InvokeAsync<int>("gPhysics.spawnBox", x, y, width, height, mass, angle);

    public Task<int> SpawnPolygonAsync(double x, double y, Vec2[] vertices, double mass, double angle)
    {
        // Flatten to the {x, y}[] shape the JS wrapper expects.
        var pts = new PointDto[vertices.Length];
        for (var i = 0; i < vertices.Length; i++)
            pts[i] = new PointDto { X = vertices[i].X, Y = vertices[i].Y };
        return _js.InvokeAsync<int>("gPhysics.spawnPolygon", x, y, pts, mass, angle);
    }

    public Task<int> SpawnWallAsync(double x, double y, double width, double height)
        => _js.InvokeAsync<int>("gPhysics.spawnWall", x, y, width, height);

    public Task RemoveBodyAsync(int id) => _js.InvokeVoidAsync("gPhysics.removeBody", id);

    // ---- Per-body state ---------------------------------------------------

    public Task SetMassAsync(int id, double mass) => _js.InvokeVoidAsync("gPhysics.setMass", id, mass);
    public Task SetPositionAsync(int id, double x, double y) => _js.InvokeVoidAsync("gPhysics.setPosition", id, x, y);
    public Task SetCircleRadiusAsync(int id, double radius) => _js.InvokeVoidAsync("gPhysics.setCircleRadius", id, radius);
    public Task SetVelocityAsync(int id, double vx, double vy) => _js.InvokeVoidAsync("gPhysics.setVelocity", id, vx, vy);
    public Task ApplyForceAsync(int id, double fx, double fy) => _js.InvokeVoidAsync("gPhysics.applyForce", id, fx, fy);
    public Task ApplyImpulseAsync(int id, double ix, double iy) => _js.InvokeVoidAsync("gPhysics.applyImpulse", id, ix, iy);

    // ---- Joints -----------------------------------------------------------

    public Task<int> CreateDistanceJointAsync(int a, int b, double length)
        => _js.InvokeAsync<int>("gPhysics.createDistanceJoint", a, b, length);

    public Task<int> CreateHingeJointAsync(int a, int b, double anchorX, double anchorY)
        => _js.InvokeAsync<int>("gPhysics.createHingeJoint", a, b, anchorX, anchorY);

    public Task<int> CreateSpringJointAsync(int a, int b, double length, double frequencyHz, double dampingRatio)
        => _js.InvokeAsync<int>("gPhysics.createSpringJoint", a, b, length, frequencyHz, dampingRatio);

    public Task RemoveJointAsync(int id) => _js.InvokeVoidAsync("gPhysics.removeJoint", id);

    // ---- Force fields -----------------------------------------------------

    public Task<int> CreateForceFieldAsync(double x, double y, double radius, double fx, double fy)
        => _js.InvokeAsync<int>("gPhysics.createForceField", x, y, radius, fx, fy);

    public Task UpdateForceFieldAsync(int id, double x, double y, double radius, double fx, double fy)
        => _js.InvokeVoidAsync("gPhysics.updateForceField", id, x, y, radius, fx, fy);

    public Task RemoveForceFieldAsync(int id) => _js.InvokeVoidAsync("gPhysics.removeForceField", id);

    // ---- World ------------------------------------------------------------

    public Task SetGravityAsync(double x, double y) => _js.InvokeVoidAsync("gPhysics.setGravity", x, y);

    public Task FrameUpdateAsync(double dt, double gravityX, double gravityY, bool repel, double mouseX, double mouseY, double reach, double repelStrength, int grabbedId)
        => _js.InvokeVoidAsync("gPhysics.frameUpdate", dt, gravityX, gravityY, repel, mouseX, mouseY, reach, repelStrength, grabbedId);

    public Task StepAsync() => _js.InvokeVoidAsync("gPhysics.step");

    public Task ClearAsync() => _js.InvokeVoidAsync("gPhysics.clear");

    public async Task<IReadOnlyList<BodySnapshot>> ReadSnapshotAsync()
    {
        var snapshot = await _js.InvokeAsync<BodySnapshot[]>("gPhysics.readSnapshot");
        return snapshot;
    }
}