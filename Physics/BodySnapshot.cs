using System.Text.Json.Serialization;

namespace MassInertia.Physics;

/// <summary>A 2D point as it crosses the JS interop boundary.</summary>
public sealed class PointDto
{
    [JsonPropertyName("x")] public double X { get; set; }
    [JsonPropertyName("y")] public double Y { get; set; }
}

/// <summary>
/// One body's state as read back from the physics engine each frame. Positions
/// are in game pixels, vertices (when present) are world-space and in pixels.
/// </summary>
public sealed class BodySnapshot
{
    [JsonPropertyName("id")] public int Id { get; set; }
    [JsonPropertyName("x")] public double X { get; set; }
    [JsonPropertyName("y")] public double Y { get; set; }
    [JsonPropertyName("angle")] public double Angle { get; set; }
    [JsonPropertyName("mass")] public double Mass { get; set; }
    [JsonPropertyName("shape")] public string Shape { get; set; } = "circle";
    [JsonPropertyName("radius")] public double Radius { get; set; }
    [JsonPropertyName("vertices")] public List<PointDto>? Vertices { get; set; }
}