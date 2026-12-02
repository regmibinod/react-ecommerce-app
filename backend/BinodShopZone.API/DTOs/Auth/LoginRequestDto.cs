using System.ComponentModel.DataAnnotations;

namespace BinodShopZone.API.DTOs.Auth
{
    // Defines the email and password submitted during login.
    public class LoginRequestDto
    {
        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string Password { get; set; } = string.Empty;
    }
}