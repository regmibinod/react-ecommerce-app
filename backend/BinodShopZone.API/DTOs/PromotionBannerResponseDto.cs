namespace BinodShopZone.API.DTOs
{
    public class PromotionBannerResponseDto
    {
        // Unique banner identifier.
        public int Id { get; set; }

        // Promotional heading and description.
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;

        // Responsive promotional images.
        public string DesktopImageUrl { get; set; } = string.Empty;
        public string MobileImageUrl { get; set; } = string.Empty;

        // Promotional button information.
        public string ButtonText { get; set; } = string.Empty;
        public string ButtonLink { get; set; } = string.Empty;

        // Banner visibility and display order.
        public bool IsActive { get; set; }
        public int DisplayOrder { get; set; }

        // Banner creation date.
        public DateTime CreatedAt { get; set; }
    }
}