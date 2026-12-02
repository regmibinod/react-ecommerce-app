using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;

using BinodShopZone.API.Models;

namespace BinodShopZone.API.Data
{
    // IdentityDbContext manages user accounts and roles.
    // Our existing ecommerce database tables remain in this context.
    public class ApplicationDbContext : IdentityDbContext<ApplicationUser>
    {
        // Constructor receives database configuration from ASP.NET Core.
        public ApplicationDbContext(
            DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        // Products database table.
        public DbSet<Product> Products { get; set; }

        // Categories database table.
        public DbSet<Category> Categories { get; set; }

        // Promotional banners database table.
        public DbSet<PromotionBanner> PromotionBanners { get; set; }

        // Customer orders database table.
        public DbSet<Order> Orders { get; set; }

        // Individual products belonging to customer orders.
        public DbSet<OrderItem> OrderItems { get; set; }

        // Configure database relationships and properties.
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // Configure ASP.NET Core Identity tables first.
            base.OnModelCreating(modelBuilder);

            // Configure product price to support two decimal places.
            modelBuilder.Entity<Product>()
                .Property(p => p.Price)
                .HasPrecision(18, 2);

            // Configure one-to-many relationship:
            // One category can contain many products.
            modelBuilder.Entity<Product>()
                .HasOne(p => p.CategoryDetails)
                .WithMany(c => c.Products)
                .HasForeignKey(p => p.CategoryId)
                .OnDelete(DeleteBehavior.Restrict);

            // Configure order financial properties.
            modelBuilder.Entity<Order>()
                .Property(o => o.Subtotal)
                .HasPrecision(18, 2);

            modelBuilder.Entity<Order>()
                .Property(o => o.ShippingCost)
                .HasPrecision(18, 2);

            modelBuilder.Entity<Order>()
                .Property(o => o.Total)
                .HasPrecision(18, 2);

            // Configure optional customer account relationship:
            // One customer can have multiple orders.
            // An order can also belong to a guest checkout.
            modelBuilder.Entity<Order>()
                .HasOne(o => o.User)
                .WithMany()
                .HasForeignKey(o => o.UserId)
                .IsRequired(false)
                .OnDelete(DeleteBehavior.SetNull);

            // Configure order item financial properties.
            modelBuilder.Entity<OrderItem>()
                .Property(i => i.UnitPrice)
                .HasPrecision(18, 2);

            modelBuilder.Entity<OrderItem>()
                .Property(i => i.LineTotal)
                .HasPrecision(18, 2);

            // Configure one-to-many relationship:
            // One order can contain multiple order items.
            modelBuilder.Entity<Order>()
                .HasMany(o => o.Items)
                .WithOne(i => i.Order)
                .HasForeignKey(i => i.OrderId)
                .OnDelete(DeleteBehavior.Cascade);

            // Configure product relationship:
            // One product can appear in multiple order items.
            modelBuilder.Entity<OrderItem>()
                .HasOne(i => i.Product)
                .WithMany()
                .HasForeignKey(i => i.ProductId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}