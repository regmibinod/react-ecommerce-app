using Microsoft.EntityFrameworkCore;
using BinodShopZone.API.Models;

namespace BinodShopZone.API.Data
{
    // Represents a session with the BinodShopZone database.
    public class ApplicationDbContext : DbContext
    {
        // Receive database configuration through dependency injection.
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        // Represents the Products table in SQL Server.
        public DbSet<Product> Products { get; set; }

        // Configure database column properties.
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Store product prices with 18 digits and 2 decimal places.
            modelBuilder.Entity<Product>()
                .Property(p => p.Price)
                .HasPrecision(18, 2);
        }
    }
}