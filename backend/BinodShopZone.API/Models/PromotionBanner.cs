using System.ComponentModel.DataAnnotations;

namespace BinodShopZone.API.Models
{
    public class PromotionBanner
    {
        // Unique identifier for each promotional banner.
        public int Id { get; set; }

        // Promotional banner heading.
        [Required]
        [StringLength(100)]
        public string Title { get; set; } = string.Empty;

        // Short promotional description.
        [StringLength(500)]
        public string Description { get; set; } = string.Empty;

        // Desktop promotional image URL from Cloudinary.
        [Required]
        [StringLength(2048)]
        public string DesktopImageUrl { get; set; } = string.Empty;

        // Mobile promotional image URL from Cloudinary.
        [Required]
        [StringLength(2048)]
        public string MobileImageUrl { get; set; } = string.Empty;

        // Text displayed on the promotional button.
        [StringLength(50)]
        public string ButtonText { get; set; } = "Shop Now";

        // Destination when customers click the promotional button.
        [StringLength(500)]
        public string ButtonLink { get; set; } = "/products";

        // Controls whether the banner appears on the homepage.
        public bool IsActive { get; set; } = true;

        // Determines the order in which banners appear.
        public int DisplayOrder { get; set; } = 1;

        // Records when the banner was created.
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}