using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.JSInterop;
using MassInertia.Models;

namespace MassInertia.Pages
{
    public partial class Game
    {
        private ElementReference gameCanvas;
        private GameEngine engine = new GameEngine();
        private List<string> debugMessages = new List<string>();
        private DotNetObjectReference<Game>? dotNetRef;

        [Inject] private IJSRuntime JS { get; set; } = default!;

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (firstRender)
        {
            try
            {
                dotNetRef = DotNetObjectReference.Create(this);
                
                AddDebugMessage("Starting game initialization");
                
                // Initialize the game with the JS interop
                var result = await JS.InvokeAsync<bool>("gameInterop.initGame", gameCanvas, dotNetRef);
                AddDebugMessage($"Game initialized: {result}");
                
                // Initialize the canvas size
                engine.CanvasWidth = 800;
                engine.CanvasHeight = 600;
                
                // Set up the debug message event handler
                engine.DebugMessageAdded += AddDebugMessage;
                
                // Start the game loop
                await GameLoop();
            }
            catch (Exception ex)
            {
                AddDebugMessage($"Error: {ex.Message}");
                Console.Error.WriteLine($"Error initializing game: {ex.Message}");
                Console.Error.WriteLine(ex.ToString());
            }
        }
    }        private void AddDebugMessage(string message)
        {
            debugMessages.Add($"[{DateTime.Now.ToString("HH:mm:ss.fff")}] {message}");
            StateHasChanged();
        }

        private async Task GameLoop()
        {
            AddDebugMessage("Game loop started");
            int frameCount = 0;
            DateTime lastFpsUpdate = DateTime.Now;
            
            while (true)
            {
                frameCount++;
                
                // Update FPS counter every second
                if ((DateTime.Now - lastFpsUpdate).TotalSeconds >= 1)
                {
                    AddDebugMessage($"FPS: {frameCount}");
                    frameCount = 0;
                    lastFpsUpdate = DateTime.Now;
                }
                
                engine.UpdatePhysics();
                await Draw();
                await Task.Delay(16); // ~60 FPS
            }
        }

        [JSInvokable]
        public void OnKeyDown(string key)
        {
            switch (key)
            {
                case "ArrowLeft":
                    engine.LeftKeyPressed = true;
                    break;
                case "ArrowRight":
                    engine.RightKeyPressed = true;
                    break;
                case " ":
                case "Space":
                    engine.Thrust = true;
                    break;
            }
        }

        [JSInvokable]
        public void OnKeyUp(string key)
        {
            switch (key)
            {
                case "ArrowLeft":
                    engine.LeftKeyPressed = false;
                    break;
                case "ArrowRight":
                    engine.RightKeyPressed = false;
                    break;
                case " ":
                case "Space":
                    engine.Thrust = false;
                    break;
            }
        }

        private async Task Draw()
        {
            try
            {
                // Call the JavaScript drawGame function to render the game state
                await JS.InvokeAsync<bool>("gameInterop.drawGame", gameCanvas, 
                    engine.SpaceshipX, engine.SpaceshipY, engine.Angle, engine.Thrust,
                    engine.SphereX, engine.SphereY, GameEngine.SphereDiameter);
            }
            catch (Exception ex)
            {
                AddDebugMessage($"Draw error: {ex.Message}");
                Console.Error.WriteLine($"Error in Draw method: {ex.Message}");
                
                // Try the fallback simple drawing test if the main drawing fails
                try {
                    await JS.InvokeAsync<bool>("drawTest", gameCanvas);
                } catch {
                    // Ignore errors in fallback
                }
            }
        }
    }
}