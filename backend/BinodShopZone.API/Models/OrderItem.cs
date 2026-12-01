using System.ComponentModel.DataAnnotations;

namespace BinodShopZone.API.Models
{
    public class OrderItem
    {
        // Unique identifier for each order item.
        public int Id { get; set; }

        // Foreign key connecting this item to its order.
        public int OrderId { get; set; }

        // Navigation property for the related order.
        public Order Order { get; set; } = null!;

        // Foreign key connecting this item to a product.
        public int ProductId { get; set; }

        // Navigation property for the related product.
        public Product Product { get; set; } = null!;

        // Product details saved at the time of purchase.
        [Required]
        [StringLength(100)]
        public string ProductName { get; set; } = string.Empty;

        // Product image saved at the time of purchase.
        [Required]
        [StringLength(2048)]
        public string ImageUrl { get; set; } = string.Empty;

        // Unit price at the time of purchase.
        public decimal UnitPrice { get; set; }

        // Number of units purchased.
        [Range(1, int.MaxValue)]
        public int Quantity { get; set; }

        // Total price for this order item.
        public decimal LineTotal { get; set; }
    }
}