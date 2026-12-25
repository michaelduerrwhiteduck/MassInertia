namespace MassInertia.Physics;

/// <summary>
/// A rigid body in the simulation. The engine owns the authoritative transform;
/// this is the C#-side mirror used for picking, rendering and the mass/inertia
/// bookkeeping that gives the game its name.
/// </summary>
public sealed class Body
{
    /// <summary>Base radius factor used when (re)deriving radius from mass.</summary>
    public const double RadiusPerUnitMass = 15.0;

    /// <summary>Engine-assigned id, or -1 when the body has not been created yet.</summary>
    public int EngineId { get; set; } = -1;

    public BodyShape Shape { get; set; }

    public Vec2 Position;
    public Vec2 Velocity;
    public double Angle;
    public double Mass;
    public bool IsGrabbed;

    /// <summary>
    /// World-space outline (game pixels) mirrored from the engine each frame.
    /// Null for circles; the renderer draws this instead of the local shape.
    /// </summary>
    public Vec2[]? WorldVertices;

    public Body(Vec2 position, double mass, BodyShape shape)
    {
        Position = position;
        Velocity = Vec2.Zero;
        Mass = mass;
        Shape = shape;
    }

    /// <summary>Area-proportionate radius so heavier bodies are visibly bigger.</summary>
    public static double RadiusForMass(double mass) => RadiusPerUnitMass * Math.Sqrt(mass);

    /// <summary>Inverse mass — the multiplier applied to forces, i.e. "how much it moves".</summary>
    public double InvMass => 1.0 / Mass;

    /// <summary>Moment of inertia of a disc (I = ½·m·r²). Larger = harder to spin/move.</summary>
    public double Inertia => 0.5 * Mass * Radius * Radius;

    /// <summary>Radius of a circle body, or the bounding radius of any other shape.</summary>
    public double Radius => Shape.Kind == BodyShapeKind.Circle ? Shape.Radius : Shape.BoundingRadius;

    /// <summary>Change the mass and resscale a circle's radius to keep area proportional.</summary>
    public void SetMass(double mass)
    {
        Mass = mass;
        if (Shape.Kind == BodyShapeKind.Circle)
            Shape = Shape with { Radius = RadiusForMass(mass) };
    }
}