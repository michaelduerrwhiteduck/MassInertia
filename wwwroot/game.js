export function initGame(canvas, dotNetRef) {
    // Set up keyboard events
    window.addEventListener('keydown', (e) => {
        dotNetRef.invokeMethodAsync('OnKeyDown', e.code || e.key);
    });
    window.addEventListener('keyup', (e) => {
        dotNetRef.invokeMethodAsync('OnKeyUp', e.code || e.key);
    });
}

export function drawSpaceship(canvas, x, y, angle, thrust) {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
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
}
