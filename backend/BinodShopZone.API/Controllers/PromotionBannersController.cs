using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;

using BinodShopZone.API.Data;
using BinodShopZone.API.Models;
using BinodShopZone.API.DTOs;

namespace BinodShopZone.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PromotionBannersController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        // Inject the database context.
        public PromotionBannersController(ApplicationDbContext context)
        {
            _context = context;
        }

        // Convert a database entity into a response DTO.
        private static PromotionBannerResponseDto MapToResponse(
            PromotionBanner banner)
        {
            return new PromotionBannerResponseDto
            {
                Id = banner.Id,
                Title = banner.Title,
                Description = banner.Description,
                DesktopImageUrl = banner.DesktopImageUrl,
                MobileImageUrl = banner.MobileImageUrl,
                ButtonText = banner.ButtonText,
                ButtonLink = banner.ButtonLink,
                IsActive = banner.IsActive,
                DisplayOrder = banner.DisplayOrder,
                CreatedAt = banner.CreatedAt
            };
        }

        // GET: api/PromotionBanners
        // Public endpoint: Retrieve all banners.
        [HttpGet]
        [AllowAnonymous]
        public async Task<ActionResult<IEnumerable<PromotionBannerResponseDto>>>
            GetPromotionBanners()
        {
            var banners = await _context.PromotionBanners
                .OrderBy(b => b.DisplayOrder)
                .ThenByDescending(b => b.CreatedAt)
                .ToListAsync();

            return Ok(banners.Select(MapToResponse));
        }

        // GET: api/PromotionBanners/active
        // Public endpoint: Retrieve active banners for the homepage.
        [HttpGet("active")]
        [AllowAnonymous]
        public async Task<ActionResult<IEnumerable<PromotionBannerResponseDto>>>
            GetActivePromotionBanners()
        {
            var banners = await _context.PromotionBanners
                .Where(b => b.IsActive)
                .OrderBy(b => b.DisplayOrder)
                .ThenByDescending(b => b.CreatedAt)
                .ToListAsync();

            return Ok(banners.Select(MapToResponse));
        }

        // GET: api/PromotionBanners/5
        // Public endpoint: Retrieve one banner by ID.
        [HttpGet("{id}")]
        [AllowAnonymous]
        public async Task<ActionResult<PromotionBannerResponseDto>>
            GetPromotionBanner(int id)
        {
            var banner = await _context.PromotionBanners
                .FindAsync(id);

            if (banner == null)
            {
                return NotFound(new
                {
                    message = "Promotional banner not found."
                });
            }

            return Ok(MapToResponse(banner));
        }

        // POST: api/PromotionBanners
        // Admin only: Create a new promotional banner.
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<PromotionBannerResponseDto>>
            CreatePromotionBanner(CreatePromotionBannerDto dto)
        {
            var banner = new PromotionBanner
            {
                Title = dto.Title,
                Description = dto.Description,
                DesktopImageUrl = dto.DesktopImageUrl,
                MobileImageUrl = dto.MobileImageUrl,
                ButtonText = dto.ButtonText,
                ButtonLink = dto.ButtonLink,
                IsActive = dto.IsActive,
                DisplayOrder = dto.DisplayOrder,
                CreatedAt = DateTime.UtcNow
            };

            _context.PromotionBanners.Add(banner);

            await _context.SaveChangesAsync();

            var response = MapToResponse(banner);

            return CreatedAtAction(
                nameof(GetPromotionBanner),
                new { id = banner.Id },
                response
            );
        }

        // PUT: api/PromotionBanners/5
        // Admin only: Update an existing promotional banner.
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdatePromotionBanner(
            int id,
            UpdatePromotionBannerDto dto)
        {
            var banner = await _context.PromotionBanners
                .FindAsync(id);

            if (banner == null)
            {
                return NotFound(new
                {
                    message = "Promotional banner not found."
                });
            }

            // Update banner properties.
            banner.Title = dto.Title;
            banner.Description = dto.Description;
            banner.DesktopImageUrl = dto.DesktopImageUrl;
            banner.MobileImageUrl = dto.MobileImageUrl;
            banner.ButtonText = dto.ButtonText;
            banner.ButtonLink = dto.ButtonLink;
            banner.IsActive = dto.IsActive;
            banner.DisplayOrder = dto.DisplayOrder;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // DELETE: api/PromotionBanners/5
        // Admin only: Delete a promotional banner.
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeletePromotionBanner(int id)
        {
            var banner = await _context.PromotionBanners
                .FindAsync(id);

            if (banner == null)
            {
                return NotFound(new
                {
                    message = "Promotional banner not found."
                });
            }

            _context.PromotionBanners.Remove(banner);

            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}