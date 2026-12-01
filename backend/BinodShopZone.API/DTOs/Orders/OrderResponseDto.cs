namespace BinodShopZone.API.DTOs.Orders
{
    public class OrderResponseDto
    {
        // Unique order identifier.
        public int Id { get; set; }

        // Customer information.
        public string FullName { get; set; } = string.Empty;

        public string Email { get; set; } = string.Empty;

        public string Phone { get; set; } = string.Empty;

        // Shipping information.
        public string Address { get; set; } = string.Empty;

        public string City { get; set; } = string.Empty;

        public string Postcode { get; set; } = string.Empty;

        public string Country { get; set; } = string.Empty;

        // Order financial information.
        public decimal Subtotal { get; set; }

        public decimal ShippingCost { get; set; }

        public decimal Total { get; set; }

        // Order status and creation date.
        public string Status { get; set; } = string.Empty;

        public DateTime OrderDate { get; set; }

        // Products included in this order.
        public List<OrderItemResponseDto> Items { get; set; } = new();
    }
}