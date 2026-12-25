namespace MassInertia.Render;

/// <summary>A 2D point crossing the JS interop boundary.</summary>
public sealed class RenderPoint
{
    public double X { get; set; }
    public double Y { get; set; }
}

/// <summary>Serializable snapshot of a single body for the renderer.</summary>
public sealed class BodyDto
{
    public double X { get; set; }
    public double Y { get; set; }
    public double R { get; set; }
    public double Mass { get; set; }
    public bool Grabbed { get; set; }

    /// <summary>"circle", "box" or "polygon".</summary>
    public string Shape { get; set; } = "circle";

    /// <summary>Rotation in radians (currently unused by the renderer).</summary>
    public double Angle { get; set; }

    /// <summary>World-space vertices in pixels; null for circles.</summary>
    public List<RenderPoint>? Vertices { get; set; }
}

/// <summary>Serializable snapshot of the whole scene, sent to JS each frame.</summary>
public sealed class RenderScene
{
    public List<BodyDto> Bodies { get; set; } = new();
    public double MouseX { get; set; }
    public double MouseY { get; set; }
    public bool Repel { get; set; }
    public double Reach { get; set; }
}