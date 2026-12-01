using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace BinodShopZone.API.Models
{
    public class Product
    {
        // Unique identifier for each product.
        public int Id { get; set; }

        // Product name is required.
        [Required(ErrorMessage = "Product name is required.")]
        [StringLength(100, ErrorMessage = "Product name cannot exceed 100 characters.")]
        public string Name { get; set; } = string.Empty;

        // Product description is required.
        [Required(ErrorMessage = "Product description is required.")]
        [StringLength(1000, ErrorMessage = "Description cannot exceed 1000 characters.")]
        public string Description { get; set; } = string.Empty;

        // Product price must be greater than zero.
        [Range(0.01, 1000000, ErrorMessage = "Price must be greater than zero.")]
        public decimal Price { get; set; }

        // Stock quantity cannot be negative.
        [Range(0, int.MaxValue, ErrorMessage = "Stock quantity cannot be negative.")]
        public int StockQuantity { get; set; }

        // Product image URL.
        [Required(ErrorMessage = "Product image URL is required.")]
        [StringLength(2048)]
        [Url(ErrorMessage = "Please enter a valid image URL.")]
        public string ImageUrl { get; set; } = string.Empty;

        // Existing category name.
        // Temporarily retained for backward compatibility.
        [StringLength(50)]
        public string Category { get; set; } = string.Empty;

        // Foreign key connecting the product to a category.
        // Nullable initially to preserve existing product records.
        public int? CategoryId { get; set; }

        // Navigation property representing the related category.
        [ForeignKey(nameof(CategoryId))]
        public Category? CategoryDetails { get; set; }
    }
}