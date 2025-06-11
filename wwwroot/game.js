// Add a global log to help with debugging
console.log("Game.js module loaded");

export function initGame(canvas, dotNetRef) {
    console.log("initGame called with canvas:", canvas);
    
    // Set up keyboard events for game control
    window.addEventListener('keydown', (e) => {
        dotNetRef.invokeMethodAsync('OnKeyDown', e.code || e.key);
    });
    window.addEventListener('keyup', (e) => {
        dotNetRef.invokeMethodAsync('OnKeyUp', e.code || e.key);
    });
    
    console.log("Game initialized successfully!");
}

export function drawGame(canvas, shipX, shipY, angle, thrust, sphereX, sphereY, sphereDiameter) {
    try {
        console.log("drawGame called with canvas:", canvas);
        
        if (!canvas) {
            console.error("Canvas is null or undefined");
            return;
        }
        
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            console.error("Could not get 2D context from canvas");
            return;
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
    } catch (error) {
        console.error("Error in drawGame:", error);
    }
}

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

// Make sure this function is accessible globally as a fallback
window.drawGame = drawGame;
window.initGame = initGame;
