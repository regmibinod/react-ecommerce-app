using CloudinaryDotNet;
using CloudinaryDotNet.Actions;

namespace BinodShopZone.API.Services
{
    public class CloudinaryService
    {
        private readonly Cloudinary _cloudinary;

        // Initialise Cloudinary using credentials stored in User Secrets.
        public CloudinaryService(IConfiguration configuration)
        {
            var cloudName = configuration["Cloudinary:CloudName"];
            var apiKey = configuration["Cloudinary:ApiKey"];
            var apiSecret = configuration["Cloudinary:ApiSecret"];

            // Ensure all required credentials are configured.
            if (string.IsNullOrWhiteSpace(cloudName) ||
                string.IsNullOrWhiteSpace(apiKey) ||
                string.IsNullOrWhiteSpace(apiSecret))
            {
                throw new InvalidOperationException(
                    "Cloudinary credentials are missing."
                );
            }

            // Create an authenticated Cloudinary connection.
            var account = new Account(cloudName, apiKey, apiSecret);

            _cloudinary = new Cloudinary(account);

            // Generate secure HTTPS image URLs.
            _cloudinary.Api.Secure = true;
        }

        // Upload a product image and return its secure URL.
        public async Task<string> UploadImageAsync(IFormFile file)
        {
            using var stream = file.OpenReadStream();

            var uploadParams = new ImageUploadParams
            {
                File = new FileDescription(file.FileName, stream),

                // Organise uploaded product images in a Cloudinary folder.
                Folder = "binodshopzone/products"
            };

            var uploadResult = await _cloudinary.UploadAsync(uploadParams);

            // Check whether Cloudinary reported an upload error.
            if (uploadResult.Error != null)
            {
                throw new InvalidOperationException(
                    uploadResult.Error.Message
                );
            }

            return uploadResult.SecureUrl.ToString();
        }
    }
}