namespace BinodShopZone.API.Models
{
    public class Product
    {
        // Unique identifier for each product.
        public int Id { get; set; }

        // Basic product information.
        public string Name { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        // Product pricing.
        public decimal Price { get; set; }

        // Product inventory.
        public int StockQuantity { get; set; }

        // Product image URL.
        public string ImageUrl { get; set; } = string.Empty;

        // Product categorisation.
        public string Category { get; set; } = string.Empty;
    }
}