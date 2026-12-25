namespace MassInertia.Physics;

/// <summary>The kind of geometric shape a body is made of.</summary>
public enum BodyShapeKind
{
    Circle,
    Box,
    Polygon,
}

/// <summary>
/// Describes the geometry of a body. Circles carry a radius, boxes a width and
/// height, and polygons a list of body-local vertices (in game pixels, relative
/// to the body's centre).
/// </summary>
public readonly record struct BodyShape(
    BodyShapeKind Kind,
    double Radius = 0,
    double Width = 0,
    double Height = 0,
    Vec2[]? Vertices = null)
{
    public static BodyShape Circle(double radius) => new(BodyShapeKind.Circle, Radius: radius);

    public static BodyShape Box(double width, double height) => new(BodyShapeKind.Box, Width: width, Height: height);

    public static BodyShape Polygon(Vec2[] vertices) => new(BodyShapeKind.Polygon, Vertices: vertices);

    /// <summary>Approximate bounding radius — used for picking and hit-testing.</summary>
    public double BoundingRadius => Kind switch
    {
        BodyShapeKind.Circle => Radius,
        BodyShapeKind.Box => Math.Sqrt(Width * Width + Height * Height) * 0.5,
        BodyShapeKind.Polygon => Vertices is { Length: > 0 }
            ? Math.Sqrt(Vertices[0].X * Vertices[0].X + Vertices[0].Y * Vertices[0].Y)
            : 0,
        _ => 0,
    };
}