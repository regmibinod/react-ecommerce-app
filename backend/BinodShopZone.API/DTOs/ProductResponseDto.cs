namespace BinodShopZone.API.DTOs
{
    public class ProductResponseDto
    {
        // Unique product identifier.
        public int Id { get; set; }

        // Basic product information.
        public string Name { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        // Product pricing.
        public decimal Price { get; set; }

        // Available inventory.
        public int StockQuantity { get; set; }

        // Product image.
        public string ImageUrl { get; set; } = string.Empty;

        // Category information.
        public int? CategoryId { get; set; }

        public string Category { get; set; } = string.Empty;
    }
}