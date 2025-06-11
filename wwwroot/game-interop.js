// game-interop.js - Global JavaScript functions for the game
// This file uses global functions instead of ES modules for better Blazor WebAssembly compatibility

// Store the reference to the .NET object for callbacks
let dotNetReference = null;

// Initialize the game
window.gameInterop = {
    // Test if the gameInterop object is available
    testConnection: function() {
        console.log("gameInterop.testConnection called");
        return true;
    },
    
    // Initialize the game and store the .NET reference
    initGame: function (canvas, dotNetRef) {
        console.log("Game initialized with regular JS functions");
        dotNetReference = dotNetRef;
        
        // Set up keyboard events
        window.addEventListener('keydown', function (e) {
            dotNetRef.invokeMethodAsync('OnKeyDown', e.code || e.key);
        });
        window.addEventListener('keyup', function (e) {
            dotNetRef.invokeMethodAsync('OnKeyUp', e.code || e.key);
        });
        
        return true;
    },
    
    // Draw the game elements
    drawGame: function (canvas, shipX, shipY, angle, thrust, sphereX, sphereY, sphereDiameter) {
        try {
            console.log("Drawing game with global JS functions");
            
            if (!canvas) {
                console.error("Canvas is null or undefined");
                return false;
            }
            
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                console.error("Could not get 2D context from canvas");
                return false;
            }
            
            // Clear the canvas
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Draw the connection line between spaceship and sphere
            ctx.beginPath();
            ctx.moveTo(shipX, shipY);
            ctx.lineTo(sphereX, sphereY);
            ctx.strokeStyle = '#444';
            ctx.lineWidth = 2;
            ctx.stroke();
            
            // Draw the massive sphere
            ctx.beginPath();
            ctx.arc(sphereX, sphereY, sphereDiameter / 2, 0, Math.PI * 2);
            ctx.fillStyle = '#555';
            ctx.fill();
            ctx.strokeStyle = '#888';
            ctx.lineWidth = 2;
            ctx.stroke();
            
            // Draw center of mass marker on the sphere
            ctx.beginPath();
            ctx.arc(sphereX, sphereY, 3, 0, Math.PI * 2);
            ctx.fillStyle = '#aaa';
            ctx.fill();
            
            // Draw the spaceship
            drawSpaceship(ctx, shipX, shipY, angle, thrust);
            
            return true;
        } catch (error) {
            console.error("Error in drawGame:", error);
            return false;
        }
    }
};

// Helper function to draw the spaceship
function drawSpaceship(ctx, x, y, angle, thrust) {
    try {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        
        // Draw spaceship (triangle)
        ctx.beginPath();
        ctx.moveTo(20, 0);
        ctx.lineTo(-12, 10);
        ctx.lineTo(-8, 0);
        ctx.lineTo(-12, -10);
        ctx.closePath();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#222';
        ctx.fill();
        
        // Draw center of mass marker on the spaceship
        ctx.beginPath();
        ctx.arc(0, 0, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#aaa';
        ctx.fill();
        
        // Draw thrust flame
        if (thrust) {
            ctx.beginPath();
            ctx.moveTo(-12, 0);
            ctx.lineTo(-22, 5);
            ctx.lineTo(-22, -5);
            ctx.closePath();
            ctx.fillStyle = '#ff0';
            ctx.fill();
        }
        
        ctx.restore();
    } catch (error) {
        console.error("Error in drawSpaceship:", error);
    }
}

// Log that the script has loaded
console.log("Game interop script loaded successfully!");

// Add a global test function
window.testGameInterop = function() {
    return {
        loaded: true,
        gameInteropExists: typeof window.gameInterop !== 'undefined',
        functions: window.gameInterop ? Object.keys(window.gameInterop) : []
    };
};

// Add a direct drawTest function for debugging
window.drawTest = function(canvas) {
    try {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw a test pattern
        ctx.beginPath();
        ctx.arc(canvas.width/2, canvas.height/2, 50, 0, Math.PI * 2);
        ctx.fillStyle = 'blue';
        ctx.fill();
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        return true;
    } catch (error) {
        console.error("Error in drawTest:", error);
        return false;
    }
};
