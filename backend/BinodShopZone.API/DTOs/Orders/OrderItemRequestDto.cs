using System.ComponentModel.DataAnnotations;

namespace BinodShopZone.API.DTOs.Orders
{
    public class OrderItemRequestDto
    {
        // ID of the product being purchased.
        [Range(1, int.MaxValue, ErrorMessage = "A valid product ID is required.")]
        public int ProductId { get; set; }

        // Number of units the customer wants to purchase.
        [Range(1, 100, ErrorMessage = "Quantity must be between 1 and 100.")]
        public int Quantity { get; set; }
    }
}