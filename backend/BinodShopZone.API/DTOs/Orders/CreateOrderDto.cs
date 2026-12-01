using System.ComponentModel.DataAnnotations;

namespace BinodShopZone.API.DTOs.Orders
{
    public class CreateOrderDto
    {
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

        // Customer shipping information.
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

        // Products and quantities included in the order.
        [Required]
        [MinLength(1, ErrorMessage = "An order must contain at least one product.")]
        public List<OrderItemRequestDto> Items { get; set; } = new();
    }
}