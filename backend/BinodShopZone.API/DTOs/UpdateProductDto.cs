using System.ComponentModel.DataAnnotations;

namespace BinodShopZone.API.DTOs
{
    public class UpdateProductDto
    {
        // Product name is required.
        [Required(ErrorMessage = "Product name is required.")]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;

        // Product description is required.
        [Required(ErrorMessage = "Description is required.")]
        [StringLength(1000)]
        public string Description { get; set; } = string.Empty;

        // Product price must be greater than zero.
        [Range(0.01, 1000000)]
        public decimal Price { get; set; }

        // Stock quantity cannot be negative.
        [Range(0, int.MaxValue)]
        public int StockQuantity { get; set; }

        // Product image URL.
        [Required]
        [StringLength(2048)]
        [Url]
        public string ImageUrl { get; set; } = string.Empty;

        // ID of an existing category.
        [Range(1, int.MaxValue, ErrorMessage = "Please select a valid category.")]
        public int CategoryId { get; set; }
    }
}