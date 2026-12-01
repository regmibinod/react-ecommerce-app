using System.ComponentModel.DataAnnotations;

namespace BinodShopZone.API.Models
{
    public class Category
    {
        // Unique identifier for each category.
        public int Id { get; set; }

        // Category name is required and limited to 50 characters.
        [Required]
        [StringLength(50)]
        public string Name { get; set; } = string.Empty;

        // Optional category description.
        [StringLength(500)]
        public string Description { get; set; } = string.Empty;

        // Optional category image URL.
        [StringLength(2048)]
        public string ImageUrl { get; set; } = string.Empty;

        // Collection of products belonging to this category.
        public ICollection<Product> Products { get; set; } = new List<Product>();
    }
}