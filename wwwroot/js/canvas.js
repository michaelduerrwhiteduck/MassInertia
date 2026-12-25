// Browser-side canvas module for the Mass Inertia game.
// Owns the requestAnimationFrame loop, DPR-aware resizing and 2D drawing.
window.massInertia = {
    canvas: null,
    ctx: null,
    dotNet: null,
    observer: null,

    init(canvas, dotNet) {
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");
        this.dotNet = dotNet;

        // Let the physics module call back into .NET once the WASM is loaded.
        if (window.setDotNetRef) window.setDotNetRef(dotNet);

        this.resize();

        // Keep the backing store in sync with the element's CSS size.
        this.observer = new ResizeObserver(() => this.resize());
        this.observer.observe(canvas);
        window.addEventListener("resize", () => this.resize());

        // Keyboard shortcuts handled globally.
        window.addEventListener("keydown", (e) => {
            if (["r", "R", "g", "G", " "].includes(e.key)) {
                if (e.key === " ") e.preventDefault();
                dotNet.invokeMethodAsync("OnKey", e.key);
            }
        });

        // Kick off the Gearbox2D WASM load. The frame loop guards on readiness,
        // so physics simply starts a few frames late.
        this._startPhysics(50);

        const loop = (timestamp) => {
            this._raf = requestAnimationFrame(loop);
            dotNet.invokeMethodAsync("OnFrame", timestamp / 1000);
        };
        this._raf = requestAnimationFrame(loop);
    },

    _startPhysics(attempts) {
        if (window.gPhysics) {
            Promise.resolve(window.gPhysics.initAsync()).catch(() => { });
            return;
        }
        if (attempts > 0) setTimeout(() => this._startPhysics(attempts - 1), 100);
    },

    resize() {
        if (!this.canvas) return;
        const dpr = window.devicePixelRatio || 1;
        const w = this.canvas.clientWidth;
        const h = this.canvas.clientHeight;
        if (w <= 0 || h <= 0) return;

        const bw = Math.round(w * dpr);
        const bh = Math.round(h * dpr);
        if (this.canvas.width !== bw || this.canvas.height !== bh) {
            this.canvas.width = bw;
            this.canvas.height = bh;
        }
        this.dotNet.invokeMethodAsync("OnResize", w, h);
    },

    render(scene) {
        const ctx = this.ctx;
        const dpr = window.devicePixelRatio || 1;
        const w = this.canvas.clientWidth;
        const h = this.canvas.clientHeight;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        // Background.
        ctx.fillStyle = "#0b1020";
        ctx.fillRect(0, 0, w, h);

        // Subtle grid.
        ctx.strokeStyle = "rgba(255,255,255,0.04)";
        ctx.lineWidth = 1;
        const step = 64;
        ctx.beginPath();
        for (let x = step; x < w; x += step) {
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h);
        }
        for (let y = step; y < h; y += step) {
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
        }
        ctx.stroke();

        // Mouse influence field.
        if (scene.repel) {
            ctx.beginPath();
            ctx.arc(scene.mouseX, scene.mouseY, scene.reach, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(120,200,255,0.06)";
            ctx.fill();
            ctx.strokeStyle = "rgba(120,200,255,0.45)";
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        // Bodies.
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        for (const b of scene.bodies) {
            const hue = 210 - Math.min(b.mass, 9) * 22;
            ctx.beginPath();

            if (b.vertices && b.vertices.length > 1) {
                // Polygon / box: trace the world-space outline.
                ctx.moveTo(b.vertices[0].x, b.vertices[0].y);
                for (let i = 1; i < b.vertices.length; i++) {
                    ctx.lineTo(b.vertices[i].x, b.vertices[i].y);
                }
                ctx.closePath();
            } else {
                // Circle.
                ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
            }

            ctx.fillStyle = `hsl(${hue} 70% 55%)`;
            ctx.fill();

            if (b.grabbed) {
                ctx.lineWidth = 3;
                ctx.strokeStyle = "#ffffff";
                ctx.stroke();
            }

            // Label circles only — polygons would be too cluttered.
            if (b.shape === "circle" && b.r > 11) {
                ctx.fillStyle = "rgba(255,255,255,0.85)";
                ctx.font = "11px system-ui, sans-serif";
                ctx.fillText(b.mass.toFixed(1), b.x, b.y);
            }
        }

        // Cursor marker.
        if (scene.repel) {
            ctx.beginPath();
            ctx.arc(scene.mouseX, scene.mouseY, 4, 0, Math.PI * 2);
            ctx.fillStyle = "#ffffff";
            ctx.fill();
        }
    },
};