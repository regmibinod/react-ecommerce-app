using System.ComponentModel.DataAnnotations;

namespace BinodShopZone.API.DTOs.Orders
{
    public class OrderStatusUpdateDto
    {
        // The new status requested for the order.
        [Required]
        [StringLength(30)]
        public string Status { get; set; } = string.Empty;
    }
}