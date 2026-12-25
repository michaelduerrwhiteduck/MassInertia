using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;
using MassInertia.Physics;
using MassInertia.Render;

namespace MassInertia.Services;

/// <summary>What the left mouse button does on the canvas.</summary>
public enum InteractionMode
{
    /// <summary>Grab / spawn bodies; right-drag repels.</summary>
    Interact,
    /// <summary>Click two bodies to link them with a joint.</summary>
    Joint,
    /// <summary>Click a body to remove it.</summary>
    Delete,
}

/// <summary>
/// The game orchestrator. Owns the physics world, converts browser input events
/// into world mutations, and is the target the JS loop calls back into each frame.
/// </summary>
public sealed class Game : IDisposable
{
    private readonly CanvasInterop _canvas;
    private readonly IPhysicsWorld _engine;
    private readonly DotNetObjectReference<Game> _self;
    private readonly Random _rng = new();

    private double _lastTimestamp = -1;

    public Game(CanvasInterop canvas, IPhysicsWorld engine)
    {
        _canvas = canvas;
        _engine = engine;
        _self = DotNetObjectReference.Create(this);
        World = new World(engine);
    }

    public World World { get; }

    /// <summary>Reference passed to JS so it can call back into the game.</summary>
    public DotNetObjectReference<Game> Self => _self;

    /// <summary>Smoothed frames-per-second, surfaced to the HUD.</summary>
    public double Fps { get; private set; }

    // ---- UI-bound state ---------------------------------------------------

    public InteractionMode Mode { get; set; } = InteractionMode.Interact;
    public JointKind JointType { get; set; } = JointKind.Distance;
    public bool WindActive => World.WindActive;

    /// <summary>First body picked while in joint mode, awaiting its partner.</summary>
    public Body? PendingJointBody { get; private set; }

    // ---- JS -> .NET callbacks ---------------------------------------------

    [JSInvokable]
    public async Task OnFrame(double timestampSeconds)
    {
        if (_lastTimestamp < 0)
            _lastTimestamp = timestampSeconds;

        var dt = Math.Clamp(timestampSeconds - _lastTimestamp, 0, 0.05);
        _lastTimestamp = timestampSeconds;

        if (dt > 0)
            Fps = Fps * 0.9 + (1.0 / dt) * 0.1;

        await World.UpdateAsync(dt);
        await _canvas.RenderAsync(BuildScene());
    }

    [JSInvokable]
    public void OnResize(double width, double height) => World.Resize(width, height);

    /// <summary>Called by JS once the Gearbox2D WASM engine has finished loading.</summary>
    [JSInvokable]
    public async Task OnPhysicsReady()
    {
        if (_engine is GearboxPhysicsWorld g)
            g.IsReady = true;

        await World.ResetAsync();
    }

    [JSInvokable]
    public async Task OnKey(string key)
    {
        switch (key.ToLowerInvariant())
        {
            case "r":
                await World.ResetAsync();
                break;
            case "g":
                World.Gravity = World.Gravity.With(0, -World.Gravity.Y);
                break;
            case " ":
                World.Paused = !World.Paused;
                break;
        }
    }

    // ---- Mouse input (forwarded from the Razor canvas) -------------------

    public async Task OnMouseDownAsync(double x, double y, long button)
    {
        var pos = new Vec2(x, y);
        World.Mouse.Position = pos;
        World.Mouse.Active = true;

        if (button == 2)
        {
            // Right button: repel bodies away from the cursor.
            World.Mouse.Repelling = true;
            return;
        }

        switch (Mode)
        {
            case InteractionMode.Joint:
                await OnJointClickAsync(pos);
                break;

            case InteractionMode.Delete:
                var target = World.Pick(pos);
                if (target is not null)
                    await World.DeleteAsync(target);
                break;

            default:
                var existing = World.Pick(pos);
                var body = existing ?? await SpawnCircleAsync(pos);
                body.IsGrabbed = true;
                World.Mouse.Grabbed = body;
                break;
        }
    }

    public void OnMouseMove(double x, double y)
    {
        var pos = new Vec2(x, y);
        World.Mouse.Position = pos;
        World.Mouse.Active = true;
    }

    public async Task OnMouseUpAsync(long button)
    {
        if (button == 2)
        {
            World.Mouse.Repelling = false;
            return;
        }

        if (World.Mouse.Grabbed is { } grabbed)
        {
            grabbed.IsGrabbed = false;
            // Give the released body a little momentum so it does not sit still.
            var vx = (_rng.NextDouble() - 0.5) * 220;
            var vy = (_rng.NextDouble() - 0.5) * 220;
            grabbed.Velocity = grabbed.Velocity.With(vx, vy);
            if (grabbed.EngineId >= 0)
                await _engine.SetVelocityAsync(grabbed.EngineId, vx, vy);
            World.Mouse.Grabbed = null;
        }
    }

    public void OnMouseLeave()
    {
        World.Mouse.Active = false;
        World.Mouse.Repelling = false;
    }

    public async Task OnWheelAsync(double x, double y, double deltaY)
    {
        var body = World.Pick(new Vec2(x, y));
        if (body is null)
            return;

        var factor = deltaY < 0 ? 1.18 : 1.0 / 1.18;
        var newMass = Math.Clamp(body.Mass * factor, 0.25, 9.0);
        body.SetMass(newMass);

        if (body.EngineId >= 0)
        {
            await _engine.SetMassAsync(body.EngineId, newMass);
            if (body.Shape.Kind == BodyShapeKind.Circle)
                await _engine.SetCircleRadiusAsync(body.EngineId, body.Radius);
        }
    }

    // ---- Joint-mode click handling ---------------------------------------

    private async Task OnJointClickAsync(Vec2 pos)
    {
        var picked = World.Pick(pos);
        if (picked is null)
            return;

        if (PendingJointBody is null)
        {
            PendingJointBody = picked;
            return;
        }

        if (ReferenceEquals(PendingJointBody, picked))
        {
            // Clicked the same body again: cancel the selection.
            PendingJointBody = null;
            return;
        }

        await World.CreateJointAsync(JointType, PendingJointBody, picked);
        PendingJointBody = null;
    }

    // ---- Spawn helpers (used by the HUD buttons) -------------------------

    public Task<Body> SpawnCircleAtRandomAsync()
        => World.SpawnCircleAsync(RandomPosition(), RandomMass());

    public Task<Body> SpawnCircleAsync(Vec2 position)
        => World.SpawnCircleAsync(position, RandomMass());

    public Task<Body> SpawnBoxAtRandomAsync()
        => World.SpawnBoxAsync(RandomPosition(), RandomMass());

    public Task<Body> SpawnTriangleAtRandomAsync()
        => World.SpawnTriangleAsync(RandomPosition(), RandomMass());

    public Task<Body> SpawnHexagonAtRandomAsync()
        => World.SpawnPolygonAsync(RandomPosition(), RandomMass(), 6);

    public Task SetWindAsync(bool on) => World.SetWindAsync(on);

    public Task ResetAsync() => World.ResetAsync();

    private Vec2 RandomPosition()
    {
        var x = 80 + _rng.NextDouble() * (World.Width - 160);
        var y = 80 + _rng.NextDouble() * (World.Height - 160);
        return new Vec2(x, y);
    }

    private double RandomMass() => 0.6 + _rng.NextDouble() * 2.2;

    // ---- Scene building --------------------------------------------------

    private RenderScene BuildScene()
    {
        var scene = new RenderScene
        {
            MouseX = World.Mouse.Position.X,
            MouseY = World.Mouse.Position.Y,
            Repel = World.Mouse.Repelling,
            Reach = World.Mouse.Reach,
        };

        foreach (var body in World.Bodies)
        {
            scene.Bodies.Add(new BodyDto
            {
                X = body.Position.X,
                Y = body.Position.Y,
                R = body.Radius,
                Mass = body.Mass,
                Grabbed = body.IsGrabbed,
                Shape = body.Shape.Kind.ToString().ToLowerInvariant(),
                Angle = body.Angle,
                Vertices = body.WorldVertices is { } verts
                    ? verts.Select(v => new RenderPoint { X = v.X, Y = v.Y }).ToList()
                    : null,
            });
        }

        return scene;
    }

    public void Dispose() => _self.Dispose();
}