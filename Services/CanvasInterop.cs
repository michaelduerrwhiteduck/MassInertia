using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;
using MassInertia.Render;

namespace MassInertia.Services;

/// <summary>
/// Thin wrapper over the JavaScript canvas module. Owns the browser-side
/// requestAnimationFrame loop, resize handling and 2D drawing.
/// </summary>
public sealed class CanvasInterop
{
    private readonly IJSRuntime _js;

    public CanvasInterop(IJSRuntime js) => _js = js;

    /// <summary>Boot the JS loop, wiring it to the C# game object.</summary>
    public ValueTask InitAsync(ElementReference canvas, DotNetObjectReference<Game> game)
        => _js.InvokeVoidAsync("massInertia.init", canvas, game);

    /// <summary>Draw one frame.</summary>
    public ValueTask RenderAsync(RenderScene scene)
        => _js.InvokeVoidAsync("massInertia.render", scene);
}