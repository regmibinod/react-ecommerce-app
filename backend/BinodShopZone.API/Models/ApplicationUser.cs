using Microsoft.AspNetCore.Identity;

namespace BinodShopZone.API.Models
{
    // Represents a BinodShopZone user account.
    // IdentityUser provides email, username, password hash and security properties.
    public class ApplicationUser : IdentityUser
    {
        // User's full name.
        public string FullName { get; set; } = string.Empty;
    }
}