namespace MassInertia.Physics;

/// <summary>State describing the mouse / pointer interacting with the world.</summary>
public sealed class MouseState
{
    public Vec2 Position;
    public bool Repelling;
    public bool Active;
    public Body? Grabbed;

    /// <summary>Radius of the mouse's influence field.</summary>
    public double Reach { get; set; } = 190;

    /// <summary>Strength of the repulsion force at the centre of the field.</summary>
    public double RepelStrength { get; set; } = 3400;
}

/// <summary>Which kind of constraint to build between two bodies.</summary>
public enum JointKind
{
    Distance,
    Hinge,
    Spring,
}

/// <summary>
/// The 2D physics world. Owns an <see cref="IPhysicsWorld"/> engine, mirrors its
/// state into a list of <see cref="Body"/> objects for picking and rendering, and
/// adds the game-specific layers: viewport walls, mouse repulsion and joints.
/// </summary>
public sealed class World
{
    public List<Body> Bodies { get; } = new();
    public Vec2 Gravity { get; set; } = new(0, 1500);
    public double Width { get; private set; } = 1200;
    public double Height { get; private set; } = 800;
    public MouseState Mouse { get; } = new();
    public bool Paused { get; set; }

    /// <summary>True once the engine has loaded and the scene has been seeded.</summary>
    public bool Ready { get; private set; }

    private readonly IPhysicsWorld _engine;
    private readonly Random _rng = new(20261222);

    private readonly List<int> _wallIds = new();
    private readonly List<int> _jointIds = new();
    private int _forceFieldId = -1;
    private const double WallThickness = 60;

    public World(IPhysicsWorld engine) => _engine = engine;

    public void Resize(double width, double height)
    {
        Width = Math.Max(1, width);
        Height = Math.Max(1, height);
        _ = RebuildWallsAsync();
    }

    /// <summary>Spawn a body of an arbitrary shape.</summary>
    public async Task<Body> SpawnAsync(BodyShape shape, Vec2 position, double mass)
    {
        var engineId = shape.Kind switch
        {
            BodyShapeKind.Circle => await _engine.SpawnCircleAsync(position.X, position.Y, shape.Radius, mass),
            BodyShapeKind.Box => await _engine.SpawnBoxAsync(position.X, position.Y, shape.Width, shape.Height, mass, 0),
            BodyShapeKind.Polygon => await _engine.SpawnPolygonAsync(position.X, position.Y, shape.Vertices ?? Array.Empty<Vec2>(), mass, 0),
            _ => throw new ArgumentOutOfRangeException(nameof(shape)),
        };

        var body = new Body(position, mass, shape) { EngineId = engineId };
        Bodies.Add(body);
        return body;
    }

    public Task<Body> SpawnCircleAsync(Vec2 position, double mass)
        => SpawnAsync(BodyShape.Circle(Body.RadiusForMass(mass)), position, mass);

    public Task<Body> SpawnBoxAsync(Vec2 position, double mass)
    {
        var r = Body.RadiusForMass(mass);
        return SpawnAsync(BodyShape.Box(r * 1.7, r * 1.7), position, mass);
    }

    public Task<Body> SpawnTriangleAsync(Vec2 position, double mass)
    {
        var r = Body.RadiusForMass(mass);
        // Equilateral triangle, vertex 0 at the top, centred on the origin.
        var verts = new[]
        {
            new Vec2(0, -r),
            new Vec2(r * Math.Sqrt(3) / 2, r / 2),
            new Vec2(-r * Math.Sqrt(3) / 2, r / 2),
        };
        return SpawnAsync(BodyShape.Polygon(verts), position, mass);
    }

    public Task<Body> SpawnPolygonAsync(Vec2 position, double mass, int sides)
    {
        var r = Body.RadiusForMass(mass);
        var verts = RegularPolygon(sides, r);
        return SpawnAsync(BodyShape.Polygon(verts), position, mass);
    }

    private static Vec2[] RegularPolygon(int sides, double radius)
    {
        var verts = new Vec2[sides];
        for (var i = 0; i < sides; i++)
        {
            var a = (i / (double)sides) * Math.PI * 2;
            verts[i] = new Vec2(Math.Cos(a) * radius, Math.Sin(a) * radius);
        }
        return verts;
    }

    /// <summary>Top-most body under a point, or null.</summary>
    public Body? Pick(Vec2 point)
    {
        for (var i = Bodies.Count - 1; i >= 0; i--)
        {
            var b = Bodies[i];
            var dx = b.Position.X - point.X;
            var dy = b.Position.Y - point.Y;
            var reach = b.Radius;
            if (dx * dx + dy * dy <= reach * reach)
                return b;
        }
        return null;
    }

    /// <summary>Remove a body from the simulation and the body list.</summary>
    public async Task DeleteAsync(Body body)
    {
        if (body.EngineId >= 0)
            await _engine.RemoveBodyAsync(body.EngineId);
        Bodies.Remove(body);
        if (Mouse.Grabbed == body)
            Mouse.Grabbed = null;
    }

    public async Task ResetAsync()
    {
        await _engine.ClearAsync();
        Bodies.Clear();
        _wallIds.Clear();
        _jointIds.Clear();
        _forceFieldId = -1;
        Mouse.Repelling = false;
        Mouse.Grabbed = null;
        Mouse.Active = false;

        await RebuildWallsAsync();

        // Seed a handful of bodies so the scene is not empty on start.
        for (var i = 0; i < 6; i++)
        {
            var mass = 0.6 + _rng.NextDouble() * 2.2;
            var x = 80 + _rng.NextDouble() * (Width - 160);
            var y = 80 + _rng.NextDouble() * (Height - 160);
            var pos = new Vec2(x, y);
            switch (_rng.Next(4))
            {
                case 0: await SpawnCircleAsync(pos, mass); break;
                case 1: await SpawnBoxAsync(pos, mass); break;
                case 2: await SpawnTriangleAsync(pos, mass); break;
                default: await SpawnPolygonAsync(pos, mass, 6); break;
            }
        }

        Ready = true;
    }

    /// <summary>Advance the simulation by <paramref name="dt"/> seconds.</summary>
    public async Task UpdateAsync(double dt)
    {
        if (Paused || !_engine.IsReady)
            return;

        var mouse = Mouse;
        var grabbedId = mouse.Grabbed is { } grabbed ? grabbed.EngineId : -1;

        // Game-layer forces (gravity, mouse repulsion, damping, grab pinning)
        // run inside the engine just before it steps.
        await _engine.FrameUpdateAsync(
            dt,
            Gravity.X, Gravity.Y,
            mouse.Repelling,
            mouse.Position.X, mouse.Position.Y,
            mouse.Reach,
            mouse.RepelStrength,
            grabbedId);

        await _engine.StepAsync();

        var snapshots = await _engine.ReadSnapshotAsync();
        SyncFromSnapshots(sSnapshots: snapshots);
    }

    private void SyncFromSnapshots(IReadOnlyList<BodySnapshot> snapshots)
    {
        // Remove C# bodies whose engine body is gone (defragmented away).
        for (var i = Bodies.Count - 1; i >= 0; i--)
        {
            var b = Bodies[i];
            if (b.EngineId < 0)
                continue;
            var found = false;
            foreach (var s in snapshots)
                if (s.Id == b.EngineId) { found = true; break; }
            if (!found)
                Bodies.RemoveAt(i);
        }

        foreach (var s in snapshots)
        {
            var body = Bodies.Find(b => b.EngineId == s.Id);
            if (body is null)
                continue;

            body.Position = body.Position.With(s.X, s.Y);
            body.Angle = s.Angle;
            body.Mass = s.Mass;
            if (s.Shape == "circle")
                body.Shape = BodyShape.Circle(s.Radius);

            // Mirror the engine's world-space outline for the renderer.
            if (s.Vertices is { Count: > 0 })
            {
                var verts = new Vec2[s.Vertices.Count];
                for (var i = 0; i < s.Vertices.Count; i++)
                    verts[i] = new Vec2(s.Vertices[i].X, s.Vertices[i].Y);
                body.WorldVertices = verts;
            }
            else
            {
                body.WorldVertices = null;
            }
        }
    }

    // ---- Joints -----------------------------------------------------------

    public async Task<int> CreateJointAsync(JointKind kind, Body a, Body b)
    {
        if (a.EngineId < 0 || b.EngineId < 0)
            return -1;

        var id = kind switch
        {
            JointKind.Distance => await _engine.CreateDistanceJointAsync(a.EngineId, b.EngineId, Distance(a, b)),
            JointKind.Hinge => await _engine.CreateHingeJointAsync(a.EngineId, b.EngineId, (a.Position.X + b.Position.X) * 0.5, (a.Position.Y + b.Position.Y) * 0.5),
            JointKind.Spring => await _engine.CreateSpringJointAsync(a.EngineId, b.EngineId, Distance(a, b), 4.0, 0.7),
            _ => throw new ArgumentOutOfRangeException(nameof(kind)),
        };

        if (id >= 0)
            _jointIds.Add(id);
        return id;
    }

    public async Task RemoveJointsAsync()
    {
        foreach (var id in _jointIds)
            await _engine.RemoveJointAsync(id);
        _jointIds.Clear();
    }

    private static double Distance(Body a, Body b)
    {
        var dx = a.Position.X - b.Position.X;
        var dy = a.Position.Y - b.Position.Y;
        return Math.Sqrt(dx * dx + dy * dy);
    }

    // ---- Wind force field -------------------------------------------------

    public bool WindActive => _forceFieldId >= 0;

    public async Task SetWindAsync(bool on)
    {
        if (on && _forceFieldId < 0)
        {
            // A wide circular region covering the viewport, pushing sideways.
            var radius = Math.Sqrt(Width * Width + Height * Height) * 0.5 + 200;
            _forceFieldId = await _engine.CreateForceFieldAsync(Width * 0.5, Height * 0.5, radius, 9, 0);
        }
        else if (!on && _forceFieldId >= 0)
        {
            await _engine.RemoveForceFieldAsync(_forceFieldId);
            _forceFieldId = -1;
        }
    }

    // ---- Walls ------------------------------------------------------------

    private async Task RebuildWallsAsync()
    {
        foreach (var id in _wallIds)
            await _engine.RemoveBodyAsync(id);
        _wallIds.Clear();

        if (!_engine.IsReady)
            return;

        var t = WallThickness;
        var w = Width + t * 2;
        var h = Height + t * 2;

        _wallIds.Add(await _engine.SpawnWallAsync(Width * 0.5, -t * 0.5, w, t));   // top
        _wallIds.Add(await _engine.SpawnWallAsync(Width * 0.5, Height + t * 0.5, w, t)); // bottom
        _wallIds.Add(await _engine.SpawnWallAsync(-t * 0.5, Height * 0.5, t, h));  // left
        _wallIds.Add(await _engine.SpawnWallAsync(Width + t * 0.5, Height * 0.5, t, h)); // right
    }
}