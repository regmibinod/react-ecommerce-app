using Microsoft.AspNetCore.Mvc;
using BinodShopZone.API.Services;

namespace BinodShopZone.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ImageUploadController : ControllerBase
    {
        private readonly CloudinaryService _cloudinaryService;

        // Inject CloudinaryService through dependency injection.
        public ImageUploadController(CloudinaryService cloudinaryService)
        {
            _cloudinaryService = cloudinaryService;
        }

        // Upload a product image to Cloudinary.
        [HttpPost]
        public async Task<IActionResult> UploadImage(IFormFile file)
        {
            // Check whether an image was provided.
            if (file == null || file.Length == 0)
            {
                return BadRequest("Please select an image.");
            }

            // Only allow image files.
            if (!file.ContentType.StartsWith("image/"))
            {
                return BadRequest("Only image files are allowed.");
            }

            // Limit image uploads to 5 MB.
            if (file.Length > 5 * 1024 * 1024)
            {
                return BadRequest("Image size cannot exceed 5 MB.");
            }

            try
            {
                // Upload the image to Cloudinary.
                var imageUrl = await _cloudinaryService.UploadImageAsync(file);

                // Return the uploaded image URL to React.
                return Ok(new
                {
                    imageUrl = imageUrl
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Image upload failed.",
                    error = ex.Message
                });
            }
        }
    }
}