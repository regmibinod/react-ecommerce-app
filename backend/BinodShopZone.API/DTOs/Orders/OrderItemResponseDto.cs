namespace BinodShopZone.API.DTOs.Orders
{
    public class OrderItemResponseDto
    {
        // Unique identifier of the purchased product.
        public int ProductId { get; set; }

        // Product information saved at the time of purchase.
        public string ProductName { get; set; } = string.Empty;

        public string ImageUrl { get; set; } = string.Empty;

        // Original product price when the order was placed.
        public decimal UnitPrice { get; set; }

        // Number of units purchased.
        public int Quantity { get; set; }

        // Total price for this order item.
        public decimal LineTotal { get; set; }
    }
}