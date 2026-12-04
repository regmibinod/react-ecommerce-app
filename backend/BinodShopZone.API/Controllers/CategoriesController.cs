using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;

using BinodShopZone.API.Data;
using BinodShopZone.API.Models;

namespace BinodShopZone.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CategoriesController : ControllerBase
    {
        // Database context allows access to SQL Server.
        private readonly ApplicationDbContext _context;

        // Logger records errors without exposing sensitive details to users.
        private readonly ILogger<CategoriesController> _logger;

        // Constructor injection.
        public CategoriesController(
            ApplicationDbContext context,
            ILogger<CategoriesController> logger)
        {
            _context = context;
            _logger = logger;
        }

        // GET: api/Categories
        // Public endpoint: Anyone can view categories.
        [HttpGet]
        [AllowAnonymous]
        public async Task<IActionResult> GetAllCategories()
        {
            // AsNoTracking improves performance for read-only queries.
            var categories = await _context.Categories
                .AsNoTracking()
                .OrderBy(c => c.Id)
                .ToListAsync();

            return Ok(categories);
        }

        // GET: api/Categories/1
        // Public endpoint: Anyone can view a category.
        [HttpGet("{id:int}")]
        [AllowAnonymous]
        public async Task<IActionResult> GetCategoryById(int id)
        {
            // Validate the category ID.
            if (id <= 0)
            {
                return BadRequest(new
                {
                    message = "Please provide a valid category ID."
                });
            }

            // Retrieve the category without tracking changes.
            var category = await _context.Categories
                .AsNoTracking()
                .FirstOrDefaultAsync(c => c.Id == id);

            if (category == null)
            {
                return NotFound(new
                {
                    message = "Category not found."
                });
            }

            return Ok(category);
        }

        // POST: api/Categories
        // Admin only: Create a new category.
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateCategory(
            [FromBody] Category category)
        {
            // Ensure the category name is provided.
            if (string.IsNullOrWhiteSpace(category.Name))
            {
                return BadRequest(new
                {
                    message = "Category name is required."
                });
            }

            // Trim unnecessary spaces from submitted values.
            category.Name = category.Name.Trim();
            category.Description = category.Description?.Trim() ?? string.Empty;
            category.ImageUrl = category.ImageUrl?.Trim() ?? string.Empty;

            // Add the new category to the database.
            await _context.Categories.AddAsync(category);

            try
            {
                await _context.SaveChangesAsync();

                _logger.LogInformation(
                    "Category {CategoryId} was created successfully.",
                    category.Id
                );

                return CreatedAtAction(
                    nameof(GetCategoryById),
                    new { id = category.Id },
                    category
                );
            }
            catch (DbUpdateException ex)
            {
                // Log database errors without exposing internal details.
                _logger.LogError(
                    ex,
                    "Database error while creating a category."
                );

                return StatusCode(500, new
                {
                    message = "Unable to create the category. Please try again."
                });
            }
        }

        // PUT: api/Categories/1
        // Admin only: Update an existing category.
        [HttpPut("{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateCategory(
            int id,
            [FromBody] Category updatedCategory)
        {
            // Validate the category ID.
            if (id <= 0)
            {
                return BadRequest(new
                {
                    message = "Please provide a valid category ID."
                });
            }

            // Ensure the category name is provided.
            if (string.IsNullOrWhiteSpace(updatedCategory.Name))
            {
                return BadRequest(new
                {
                    message = "Category name is required."
                });
            }

            // Find the existing category.
            var category = await _context.Categories.FindAsync(id);

            if (category == null)
            {
                return NotFound(new
                {
                    message = "Category not found."
                });
            }

            // Update only the permitted fields.
            // The category ID and other properties remain unchanged.
            category.Name = updatedCategory.Name.Trim();

            category.Description =
                updatedCategory.Description?.Trim() ?? string.Empty;

            category.ImageUrl =
                updatedCategory.ImageUrl?.Trim() ?? string.Empty;

            try
            {
                await _context.SaveChangesAsync();

                _logger.LogInformation(
                    "Category {CategoryId} was updated successfully.",
                    id
                );

                return NoContent();
            }
            catch (DbUpdateException ex)
            {
                _logger.LogError(
                    ex,
                    "Database error while updating category {CategoryId}.",
                    id
                );

                return StatusCode(500, new
                {
                    message = "Unable to update the category. Please try again."
                });
            }
        }

        // DELETE: api/Categories/1
        // Admin only: Delete a category only when it has no associated products.
        [HttpDelete("{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteCategory(int id)
        {
            // Validate the category ID.
            if (id <= 0)
            {
                return BadRequest(new
                {
                    message = "Please provide a valid category ID."
                });
            }

            // Find the category.
            var category = await _context.Categories.FindAsync(id);

            if (category == null)
            {
                return NotFound(new
                {
                    message = "Category not found."
                });
            }

            // Check whether any products belong to this category.
            var hasProducts = await _context.Products
                .AnyAsync(p => p.CategoryId == id);

            // Prevent deletion if products are associated with it.
            if (hasProducts)
            {
                return Conflict(new
                {
                    message = "Cannot delete this category because it contains products. Move or delete the products first."
                });
            }

            // Delete the category if it has no associated products.
            _context.Categories.Remove(category);

            try
            {
                await _context.SaveChangesAsync();

                _logger.LogInformation(
                    "Category {CategoryId} was deleted successfully.",
                    id
                );

                return NoContent();
            }
            catch (DbUpdateException ex)
            {
                // A database constraint may prevent deletion if a product
                // becomes associated with the category during this operation.
                _logger.LogWarning(
                    ex,
                    "Unable to delete category {CategoryId} due to a database constraint.",
                    id
                );

                return Conflict(new
                {
                    message = "This category cannot be deleted because it is being used by other records."
                });
            }
        }
    }
}