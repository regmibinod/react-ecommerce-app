
using Microsoft.EntityFrameworkCore;
using BinodShopZone.API.Data;
using BinodShopZone.API.Services;
var builder = WebApplication.CreateBuilder(args);
// Register AutoMapper and load mapping configurations.

// Register controller services.
builder.Services.AddControllers();

// Register CloudinaryService for dependency injection.
builder.Services.AddSingleton<CloudinaryService>();
// Configure CORS to allow requests from the React frontend.
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp", policy =>
    {
        policy.WithOrigins(
            "http://localhost:5173",
            "http://localhost:5174",
            "http://localhost:5175"
        )
        .AllowAnyHeader()
        .AllowAnyMethod();
    });
});
// Register the database context and configure SQL Server.
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection")
    )
);

// Register Swagger services.
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Enable Swagger in development mode.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

// Allow the configured React frontend to access the API.
app.UseCors("AllowReactApp");

app.UseAuthorization();

// Map controller endpoints.
app.MapControllers();

app.Run();