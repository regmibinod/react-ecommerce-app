using Microsoft.AspNetCore.Identity;

using BinodShopZone.API.Models;

namespace BinodShopZone.API.Services
{
    public static class IdentitySeeder
    {
        public static async Task SeedAsync(
            IServiceProvider serviceProvider,
            IConfiguration configuration)
        {
            // Get Identity services from dependency injection.
            var roleManager =
                serviceProvider.GetRequiredService<RoleManager<IdentityRole>>();

            var userManager =
                serviceProvider.GetRequiredService<UserManager<ApplicationUser>>();

            // Define the application roles.
            string[] roles = { "Admin", "Customer" };

            // Create roles if they don't already exist.
            foreach (var role in roles)
            {
                if (!await roleManager.RoleExistsAsync(role))
                {
                    var roleResult = await roleManager.CreateAsync(
                        new IdentityRole(role)
                    );

                    if (!roleResult.Succeeded)
                    {
                        throw new InvalidOperationException(
                            $"Failed to create role: {role}. " +
                            string.Join(", ",
                                roleResult.Errors.Select(e => e.Description))
                        );
                    }
                }
            }

            // Read demo administrator details from secure configuration.
            var adminEmail = configuration["Admin:Email"];
            var adminPassword = configuration["Admin:Password"];

            if (string.IsNullOrWhiteSpace(adminEmail) ||
                string.IsNullOrWhiteSpace(adminPassword))
            {
                throw new InvalidOperationException(
                    "Admin email or password is missing from configuration."
                );
            }

            // Check whether the demo administrator already exists.
            var adminUser = await userManager.FindByEmailAsync(adminEmail);

            // Create the administrator account if it doesn't exist.
            if (adminUser == null)
            {
                adminUser = new ApplicationUser
                {
                    FullName = "BinodShopZone Demo Administrator",
                    UserName = adminEmail,
                    Email = adminEmail,
                    EmailConfirmed = true
                };

                var createResult = await userManager.CreateAsync(
                    adminUser,
                    adminPassword
                );

                if (!createResult.Succeeded)
                {
                    throw new InvalidOperationException(
                        "Failed to create demo administrator: " +
                        string.Join(", ",
                            createResult.Errors.Select(e => e.Description))
                    );
                }
            }

            // Ensure the administrator has the Admin role.
            if (!await userManager.IsInRoleAsync(adminUser, "Admin"))
            {
                var roleResult = await userManager.AddToRoleAsync(
                    adminUser,
                    "Admin"
                );

                if (!roleResult.Succeeded)
                {
                    throw new InvalidOperationException(
                        "Failed to assign Admin role: " +
                        string.Join(", ",
                            roleResult.Errors.Select(e => e.Description))
                    );
                }
            }
        }
    }
}