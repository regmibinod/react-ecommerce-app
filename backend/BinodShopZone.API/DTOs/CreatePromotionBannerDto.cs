using System.ComponentModel.DataAnnotations;

namespace BinodShopZone.API.DTOs
{
    public class CreatePromotionBannerDto
    {
        [Required]
        [StringLength(100)]
        public string Title { get; set; } = string.Empty;

        [StringLength(500)]
        public string Description { get; set; } = string.Empty;

        [Required]
        [Url]
        [StringLength(2048)]
        public string DesktopImageUrl { get; set; } = string.Empty;

        [Required]
        [Url]
        [StringLength(2048)]
        public string MobileImageUrl { get; set; } = string.Empty;

        [StringLength(50)]
        public string ButtonText { get; set; } = "Shop Now";

        [StringLength(500)]
        public string ButtonLink { get; set; } = "/products";

        public bool IsActive { get; set; } = true;

        [Range(1, 100)]
        public int DisplayOrder { get; set; } = 1;
    }
}