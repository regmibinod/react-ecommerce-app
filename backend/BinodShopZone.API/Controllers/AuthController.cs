using System.ComponentModel.DataAnnotations;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;

using BinodShopZone.API.DTOs.Auth;
using BinodShopZone.API.Models;

namespace BinodShopZone.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IConfiguration _configuration;

        public AuthController(
            UserManager<ApplicationUser> userManager,
            IConfiguration configuration)
        {
            _userManager = userManager;
            _configuration = configuration;
        }

        // POST: api/Auth/register
        // Allows customers to create their own accounts.
        [HttpPost("register")]
        [AllowAnonymous]
        public async Task<IActionResult> Register(
            [FromBody] RegisterRequestDto request)
        {
            // Check whether the email address is already registered.
            var existingUser = await _userManager.FindByEmailAsync(
                request.Email.Trim()
            );

            if (existingUser != null)
            {
                return BadRequest(new
                {
                    message = "An account with this email address already exists."
                });
            }

            // Create the new customer account.
            var user = new ApplicationUser
            {
                FullName = request.FullName.Trim(),
                Email = request.Email.Trim(),
                UserName = request.Email.Trim()
            };

            // Identity securely hashes the password before storing it.
            var result = await _userManager.CreateAsync(
                user,
                request.Password
            );

            // Return any Identity validation errors.
            if (!result.Succeeded)
            {
                return BadRequest(new
                {
                    message = "Customer registration failed.",
                    errors = result.Errors.Select(error => error.Description)
                });
            }

            // Automatically assign the Customer role.
            var roleResult = await _userManager.AddToRoleAsync(
                user,
                "Customer"
            );

            // Remove the account if role assignment fails.
            if (!roleResult.Succeeded)
            {
                await _userManager.DeleteAsync(user);

                return StatusCode(500, new
                {
                    message = "Unable to assign the Customer role.",
                    errors = roleResult.Errors.Select(error => error.Description)
                });
            }

            // Generate a JWT token for the new customer.
            var response = await GenerateTokenResponse(user);

            return Ok(response);
        }

        // POST: api/Auth/login
        // Allows administrators to log in.
        [HttpPost("login")]
        [AllowAnonymous]
        public async Task<IActionResult> Login(
            [FromBody] LoginRequestDto request)
        {
            var user = await _userManager.FindByEmailAsync(request.Email);

            if (user == null ||
                !await _userManager.CheckPasswordAsync(user, request.Password))
            {
                return Unauthorized(new
                {
                    message = "Invalid email or password."
                });
            }

            // Only Admin accounts can use this endpoint.
            if (!await _userManager.IsInRoleAsync(user, "Admin"))
            {
                return Forbid();
            }

            var response = await GenerateTokenResponse(user);

            return Ok(response);
        }

        // POST: api/Auth/customer-login
        // Allows customers to log in separately from administrators.
        [HttpPost("customer-login")]
        [AllowAnonymous]
        public async Task<IActionResult> CustomerLogin(
            [FromBody] LoginRequestDto request)
        {
            var user = await _userManager.FindByEmailAsync(request.Email);

            // Check whether the email and password are correct.
            if (user == null ||
                !await _userManager.CheckPasswordAsync(user, request.Password))
            {
                return Unauthorized(new
                {
                    message = "Invalid email or password."
                });
            }

            // Only accounts assigned the Customer role can use this endpoint.
            if (!await _userManager.IsInRoleAsync(user, "Customer"))
            {
                return Forbid();
            }

            // Generate a JWT token containing the Customer role.
            var response = await GenerateTokenResponse(user);

            return Ok(response);
        }

        // Generates a JWT token for an authenticated user.
        private async Task<LoginResponseDto> GenerateTokenResponse(
            ApplicationUser user)
        {
            // Read JWT settings from application configuration.
            var jwtKey = _configuration["Jwt:Key"];
            var jwtIssuer = _configuration["Jwt:Issuer"];
            var jwtAudience = _configuration["Jwt:Audience"];

            if (string.IsNullOrWhiteSpace(jwtKey) ||
                string.IsNullOrWhiteSpace(jwtIssuer) ||
                string.IsNullOrWhiteSpace(jwtAudience))
            {
                throw new InvalidOperationException(
                    "JWT configuration is incomplete."
                );
            }

            // Default token expiry is 60 minutes.
            var expiryMinutes =
                _configuration.GetValue<int>("Jwt:ExpiryMinutes", 60);

            var expiresAt = DateTime.UtcNow.AddMinutes(expiryMinutes);

            // Retrieve the user's assigned roles.
            var roles = await _userManager.GetRolesAsync(user);

            // Define the information stored inside the JWT token.
            var claims = new List<Claim>
            {
                new Claim(JwtRegisteredClaimNames.Sub, user.Id),

                new Claim(ClaimTypes.NameIdentifier, user.Id),

                new Claim(
                    JwtRegisteredClaimNames.Email,
                    user.Email ?? string.Empty
                ),

                new Claim(ClaimTypes.Name, user.FullName),

                new Claim(
                    JwtRegisteredClaimNames.Jti,
                    Guid.NewGuid().ToString()
                )
            };

            // Add the user's roles to the token.
            foreach (var role in roles)
            {
                claims.Add(new Claim(ClaimTypes.Role, role));
            }

            // Create the signing key.
            var securityKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(jwtKey)
            );

            var credentials = new SigningCredentials(
                securityKey,
                SecurityAlgorithms.HmacSha256
            );

            // Generate the JWT token.
            var token = new JwtSecurityToken(
                issuer: jwtIssuer,
                audience: jwtAudience,
                claims: claims,
                expires: expiresAt,
                signingCredentials: credentials
            );

            var tokenString = new JwtSecurityTokenHandler()
                .WriteToken(token);

            // Return authentication information.
            return new LoginResponseDto
            {
                Token = tokenString,
                ExpiresAt = expiresAt,
                Email = user.Email ?? string.Empty,
                FullName = user.FullName,
                Roles = roles.ToList()
            };
        }

        // Request model for customer registration.
        public class RegisterRequestDto
        {
            [Required]
            [StringLength(100, MinimumLength = 2)]
            public string FullName { get; set; } = string.Empty;

            [Required]
            [EmailAddress]
            [StringLength(256)]
            public string Email { get; set; } = string.Empty;

            [Required]
            [MinLength(8)]
            public string Password { get; set; } = string.Empty;

            [Required]
            [Compare(nameof(Password))]
            public string ConfirmPassword { get; set; } = string.Empty;
        }
    }
}