using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;

using BinodShopZone.API.Services;

namespace BinodShopZone.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin")]
    public class ImageUploadController : ControllerBase
    {
        private readonly CloudinaryService _cloudinaryService;

        // Inject CloudinaryService through dependency injection.
        public ImageUploadController(CloudinaryService cloudinaryService)
        {
            _cloudinaryService = cloudinaryService;
        }

        // Only Admin users can upload product images.
        [HttpPost]
        public async Task<IActionResult> UploadImage(IFormFile file)
        {
            // Check whether an image was provided.
            if (file == null || file.Length == 0)
            {
                return BadRequest("Please select an image.");
            }

            // Limit image uploads to 5 MB.
            if (file.Length > 5 * 1024 * 1024)
            {
                return BadRequest("Image size cannot exceed 5 MB.");
            }

            // Allow only JPEG, PNG and WebP images.
            var allowedContentTypes = new[]
            {
                "image/jpeg",
                "image/png",
                "image/webp"
            };

            if (!allowedContentTypes.Contains(
                file.ContentType,
                StringComparer.OrdinalIgnoreCase))
            {
                return BadRequest("Only JPG, PNG and WebP images are allowed.");
            }

            // Verify the actual file signature instead of trusting ContentType.
            await using (var stream = file.OpenReadStream())
            {
                var header = new byte[12];
                var bytesRead = 0;

                // Read the first 12 bytes of the uploaded file.
                while (bytesRead < header.Length)
                {
                    var read = await stream.ReadAsync(
                        header.AsMemory(bytesRead)
                    );

                    if (read == 0)
                    {
                        break;
                    }

                    bytesRead += read;
                }

                // Check the actual image file signature.
                bool isPng =
                    bytesRead >= 8 &&
                    header[0] == 0x89 &&
                    header[1] == 0x50 &&
                    header[2] == 0x4E &&
                    header[3] == 0x47 &&
                    header[4] == 0x0D &&
                    header[5] == 0x0A &&
                    header[6] == 0x1A &&
                    header[7] == 0x0A;

                bool isJpeg =
                    bytesRead >= 3 &&
                    header[0] == 0xFF &&
                    header[1] == 0xD8 &&
                    header[2] == 0xFF;

                bool isWebP =
                    bytesRead >= 12 &&
                    header[0] == 0x52 &&
                    header[1] == 0x49 &&
                    header[2] == 0x46 &&
                    header[3] == 0x46 &&
                    header[8] == 0x57 &&
                    header[9] == 0x45 &&
                    header[10] == 0x42 &&
                    header[11] == 0x50;

                if (!isPng && !isJpeg && !isWebP)
                {
                    return BadRequest("The uploaded file is not a valid supported image.");
                }

                // Ensure the file signature matches its declared content type.
                bool validContentType =
                    (isPng && file.ContentType.Equals(
                        "image/png",
                        StringComparison.OrdinalIgnoreCase)) ||

                    (isJpeg && file.ContentType.Equals(
                        "image/jpeg",
                        StringComparison.OrdinalIgnoreCase)) ||

                    (isWebP && file.ContentType.Equals(
                        "image/webp",
                        StringComparison.OrdinalIgnoreCase));

                if (!validContentType)
                {
                    return BadRequest("The image file type does not match its content.");
                }
            }

            try
            {
                // Upload the validated image to Cloudinary.
                var imageUrl = await _cloudinaryService.UploadImageAsync(file);

                // Return the uploaded image URL to React.
                return Ok(new
                {
                    imageUrl = imageUrl
                });
            }
            catch (Exception)
            {
                // Avoid exposing internal server details.
                return StatusCode(500, new
                {
                    message = "Image upload failed."
                });
            }
        }
    }
}