using System.ComponentModel.DataAnnotations;

namespace BinodShopZone.API.Models
{
    public class Order
    {
        // Unique database identifier for each order.
        public int Id { get; set; }

        // Customer account ownership.
        // Nullable to support guest checkout.
        public string? UserId { get; set; }

        // Navigation property connecting the order to its customer account.
        public ApplicationUser? User { get; set; }

        // Customer contact information.
        [Required]
        [StringLength(100)]
        public string FullName { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        [StringLength(150)]
        public string Email { get; set; } = string.Empty;

        [Required]
        [Phone]
        [StringLength(30)]
        public string Phone { get; set; } = string.Empty;

        // Customer shipping address.
        [Required]
        [StringLength(200)]
        public string Address { get; set; } = string.Empty;

        [Required]
        [StringLength(100)]
        public string City { get; set; } = string.Empty;

        [Required]
        [StringLength(20)]
        public string Postcode { get; set; } = string.Empty;

        [Required]
        [StringLength(100)]
        public string Country { get; set; } = string.Empty;

        // Financial information.
        public decimal Subtotal { get; set; }

        public decimal ShippingCost { get; set; }

        public decimal Total { get; set; }

        // Initial order status.
        [Required]
        [StringLength(30)]
        public string Status { get; set; } = "Processing";

        // Date and time when the order was created.
        public DateTime OrderDate { get; set; } = DateTime.UtcNow;

        // Products belonging to this order.
        public ICollection<OrderItem> Items { get; set; } = new List<OrderItem>();
    }
}