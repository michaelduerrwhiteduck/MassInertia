using System;
using System.Collections.Generic;
using Microsoft.JSInterop;

namespace MassInertia.Models
{
    /// <summary>
    /// Core game engine that handles physics calculations and game state
    /// </summary>
    public class GameEngine
    {
        // Game state
        public double SpaceshipX { get; private set; }
        public double SpaceshipY { get; private set; }
        public double SphereX { get; private set; }
        public double SphereY { get; private set; }
        public double VelocityX { get; private set; }
        public double VelocityY { get; private set; }
        public double SphereVelocityX { get; private set; }
        public double SphereVelocityY { get; private set; }
        public double Angle { get; private set; } // radians
        public double CanvasWidth { get; set; } = 800;
        public double CanvasHeight { get; set; } = 600;
        public bool LeftKeyPressed { get; set; }
        public bool RightKeyPressed { get; set; }
        public bool Thrust { get; set; }

        // Physics constants
        public const double ThrustPower = 0.15;
        public const double AirResistance = 0.995;
        public const double Gravity = 0.005;
        public const double RotationSpeed = 0.07;
        public const double ConnectionLength = 75; // Fixed distance between spaceship and sphere
        public const double SpaceshipMass = 1.0;
        public const double SphereMass = 10.0; // Sphere is 10 times more massive
        public const double SphereDiameter = 50; // Sphere size (pixels)
        public const double SpaceshipSize = 20; // Approximate size of spaceship (pixels)

        // Event for debug messages
        public event Action<string>? DebugMessageAdded;

        public GameEngine()
        {
            // Initialize positions
            SpaceshipX = 400;
            SpaceshipY = 300;
            
            // Initialize sphere position based on connection length
            SphereX = SpaceshipX + ConnectionLength;
            SphereY = SpaceshipY;
        }

        // Logs a debug message
        protected void AddDebugMessage(string message)
        {
            DebugMessageAdded?.Invoke(message);
        }

        // Calculates the direction vector from the spaceship to the sphere
        private (double dx, double dy, double length) GetConnectionVector()
        {
            double dx = SphereX - SpaceshipX;
            double dy = SphereY - SpaceshipY;
            double length = Math.Sqrt(dx * dx + dy * dy);
            
            // Normalize the vector
            if (length > 0)
            {
                dx /= length;
                dy /= length;
            }
            
            return (dx, dy, length);
        }

        // Updates the sphere position to maintain fixed distance
        private void UpdateSpherePosition()
        {
            var (dx, dy, length) = GetConnectionVector();
            
            if (length == 0)
            {
                // If objects are at the same position, place sphere to the right
                SphereX = SpaceshipX + ConnectionLength;
                SphereY = SpaceshipY;
            }
            else
            {
                // Adjust the sphere position to maintain fixed distance
                SphereX = SpaceshipX + dx * ConnectionLength;
                SphereY = SpaceshipY + dy * ConnectionLength;
            }
        }

        // Main physics update function - call this every frame
        public void UpdatePhysics()
        {
            // Apply rotation based on key state
            if (LeftKeyPressed)
                Angle -= RotationSpeed;
            if (RightKeyPressed)
                Angle += RotationSpeed;

            // Calculate thrust vector based on spaceship orientation
            double thrustX = 0;
            double thrustY = 0;
            
            if (Thrust)
            {
                // Negative sign to make thrust go in the direction the ship is pointing
                thrustX = -Math.Cos(Angle) * ThrustPower;
                thrustY = -Math.Sin(Angle) * ThrustPower;
            }
            
            // Get the connection vector (direction from spaceship to sphere)
            var (connDx, connDy, connLength) = GetConnectionVector();
            
            if (Thrust && connLength > 0)
            {
                // Project thrust force onto connection direction (parallel component)
                double thrustDotConnection = thrustX * connDx + thrustY * connDy;
                double parallelThrustX = thrustDotConnection * connDx;
                double parallelThrustY = thrustDotConnection * connDy;
                
                // Perpendicular component (affects only the spaceship)
                double perpThrustX = thrustX - parallelThrustX;
                double perpThrustY = thrustY - parallelThrustY;
                
                // Apply perpendicular force to spaceship
                VelocityX += perpThrustX;
                VelocityY += perpThrustY;
                
                // Apply parallel force to both objects based on their mass ratio
                double totalMass = SpaceshipMass + SphereMass;
                double spaceshipRatio = SphereMass / totalMass;
                double sphereRatio = SpaceshipMass / totalMass;
                
                // Force applied to spaceship (in opposite direction)
                VelocityX -= parallelThrustX * spaceshipRatio;
                VelocityY -= parallelThrustY * spaceshipRatio;
                
                // Force applied to sphere
                SphereVelocityX += parallelThrustX * sphereRatio;
                SphereVelocityY += parallelThrustY * sphereRatio;
            }

            // Apply air resistance
            VelocityX *= AirResistance;
            VelocityY *= AirResistance;
            SphereVelocityX *= AirResistance;
            SphereVelocityY *= AirResistance;
            
            // Apply gravity
            VelocityY += Gravity;
            SphereVelocityY += Gravity;
            
            // Update spaceship position
            SpaceshipX += VelocityX;
            SpaceshipY += VelocityY;
            
            // Update sphere position
            SphereX += SphereVelocityX;
            SphereY += SphereVelocityY;
            
            // Enforce rigid connection constraint
            UpdateSpherePosition();
            
            // Handle screen wrapping
            HandleScreenWrapping();
        }
        
        private void HandleScreenWrapping()
        {
            // Wrap spaceship around the screen
            if (SpaceshipX < 0) SpaceshipX = CanvasWidth;
            if (SpaceshipX > CanvasWidth) SpaceshipX = 0;
            if (SpaceshipY < 0) SpaceshipY = CanvasHeight;
            if (SpaceshipY > CanvasHeight) SpaceshipY = 0;
            
            // Since the sphere is connected, update its position after wrapping
            UpdateSpherePosition();
        }
    }
}