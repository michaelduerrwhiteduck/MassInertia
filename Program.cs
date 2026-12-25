using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.WebAssembly.Hosting;
using MassInertia;
using MassInertia.Physics;
using MassInertia.Services;

var builder = WebAssemblyHostBuilder.CreateDefault(args);
builder.RootComponents.Add<App>("#app");
builder.RootComponents.Add<HeadOutlet>("head::after");

builder.Services.AddScoped(sp => new HttpClient { BaseAddress = new Uri(builder.HostEnvironment.BaseAddress) });

// Gearbox2D runs in the browser behind this IPhysicsWorld implementation.
builder.Services.AddScoped<IPhysicsWorld, GearboxPhysicsWorld>();

// Game and CanvasInterop are scoped to the circuit (one per browser tab), so the
// JS requestAnimationFrame loop's DotNetObjectReference stays valid for the session.
builder.Services.AddScoped<Game>();
builder.Services.AddScoped<CanvasInterop>();

await builder.Build().RunAsync();