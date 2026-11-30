using Microsoft.EntityFrameworkCore;
using BinodShopZone.API.Data;

var builder = WebApplication.CreateBuilder(args);

// Register controller services.
builder.Services.AddControllers();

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

app.UseAuthorization();

// Map controller endpoints.
app.MapControllers();

app.Run();