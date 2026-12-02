namespace BinodShopZone.API.DTOs.Auth
{
    // Defines the information returned after a successful login.
    public class LoginResponseDto
    {
        // JWT token used to authenticate future API requests.
        public string Token { get; set; } = string.Empty;

        // Date and time when the JWT token expires.
        public DateTime ExpiresAt { get; set; }

        // Logged-in user's email address.
        public string Email { get; set; } = string.Empty;

        // Logged-in user's full name.
        public string FullName { get; set; } = string.Empty;

        // Roles assigned to the logged-in user.
        public List<string> Roles { get; set; } = new();
    }
}