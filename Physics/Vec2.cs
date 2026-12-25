namespace MassInertia.Physics;

/// <summary>A lightweight 2D vector used throughout the physics engine.</summary>
public readonly record struct Vec2(double X, double Y)
{
    public static Vec2 Zero => new(0, 0);

    public double Length => Math.Sqrt(X * X + Y * Y);

    public Vec2 Normalized => Length <= 1e-9 ? Zero : new Vec2(X / Length, Y / Length);

    /// <summary>Return a copy with individual components replaced.</summary>
    public Vec2 With(double x, double y) => new Vec2(x, y);

    public double Dot(Vec2 other) => X * other.X + Y * other.Y;

    public static Vec2 operator +(Vec2 a, Vec2 b) => new(a.X + b.X, a.Y + b.Y);
    public static Vec2 operator -(Vec2 a, Vec2 b) => new(a.X - b.X, a.Y - b.Y);
    public static Vec2 operator *(Vec2 a, double scale) => new(a.X * scale, a.Y * scale);
    public static Vec2 operator /(Vec2 a, double scale) => new(a.X / scale, a.Y / scale);
}