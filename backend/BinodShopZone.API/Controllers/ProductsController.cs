using BinodShopZone.API.DTOs;
using BinodShopZone.API.Data;
using BinodShopZone.API.Models;

using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;

namespace BinodShopZone.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<ProductsController> _logger;

        // Inject database context and logger.
        public ProductsController(
            ApplicationDbContext context,
            ILogger<ProductsController> logger)
        {
            _context = context;
            _logger = logger;
        }

        // GET: api/products
        // Public endpoint: Retrieve all products.
        [HttpGet]
        [AllowAnonymous]
        public async Task<IActionResult> GetAllProducts()
        {
            var products = await _context.Products
                .AsNoTracking()
                .OrderBy(product => product.Id)
                .ToListAsync();

            // Convert database entities into response DTOs.
            var productResponses = products.Select(product =>
                new ProductResponseDto
                {
                    Id = product.Id,
                    Name = product.Name,
                    Description = product.Description,
                    Price = product.Price,
                    StockQuantity = product.StockQuantity,
                    ImageUrl = product.ImageUrl,
                    CategoryId = product.CategoryId,
                    Category = product.Category
                }).ToList();

            return Ok(productResponses);
        }

        // GET: api/products/1
        // Public endpoint: Retrieve one product.
        [HttpGet("{id:int}")]
        [AllowAnonymous]
        public async Task<IActionResult> GetProductById(int id)
        {
            if (id <= 0)
            {
                return BadRequest(new
                {
                    message = "A valid product ID is required."
                });
            }

            var product = await _context.Products
                .AsNoTracking()
                .FirstOrDefaultAsync(product => product.Id == id);

            if (product == null)
            {
                return NotFound(new
                {
                    message = "Product not found."
                });
            }

            var productResponse = new ProductResponseDto
            {
                Id = product.Id,
                Name = product.Name,
                Description = product.Description,
                Price = product.Price,
                StockQuantity = product.StockQuantity,
                ImageUrl = product.ImageUrl,
                CategoryId = product.CategoryId,
                Category = product.Category
            };

            return Ok(productResponse);
        }

        // POST: api/products
        // Admin only: Create a product.
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateProduct(
            [FromBody] CreateProductDto productDto)
        {
            // Find the selected category.
            var category = await _context.Categories
                .FindAsync(productDto.CategoryId);

            if (category == null)
            {
                return BadRequest(new
                {
                    message = "The selected category does not exist."
                });
            }

            // Create the product.
            var product = new Product
            {
                Name = productDto.Name.Trim(),
                Description = productDto.Description.Trim(),
                Price = productDto.Price,
                StockQuantity = productDto.StockQuantity,
                ImageUrl = productDto.ImageUrl.Trim(),

                CategoryId = category.Id,
                Category = category.Name
            };

            try
            {
                await _context.Products.AddAsync(product);

                await _context.SaveChangesAsync();

                _logger.LogInformation(
                    "Product {ProductId} was created successfully.",
                    product.Id);

                var productResponse = new ProductResponseDto
                {
                    Id = product.Id,
                    Name = product.Name,
                    Description = product.Description,
                    Price = product.Price,
                    StockQuantity = product.StockQuantity,
                    ImageUrl = product.ImageUrl,
                    CategoryId = product.CategoryId,
                    Category = product.Category
                };

                return CreatedAtAction(
                    nameof(GetProductById),
                    new { id = product.Id },
                    productResponse
                );
            }
            catch (DbUpdateException ex)
            {
                _logger.LogError(
                    ex,
                    "Database error while creating a product.");

                return StatusCode(
                    StatusCodes.Status500InternalServerError,
                    new
                    {
                        message = "Unable to create the product. Please try again."
                    });
            }
        }

        // PUT: api/products/1
        // Admin only: Update an existing product.
        [HttpPut("{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateProduct(
            int id,
            [FromBody] UpdateProductDto updatedProduct)
        {
            if (id <= 0)
            {
                return BadRequest(new
                {
                    message = "A valid product ID is required."
                });
            }

            var product = await _context.Products.FindAsync(id);

            if (product == null)
            {
                return NotFound(new
                {
                    message = "Product not found."
                });
            }

            // Verify the selected category exists.
            var category = await _context.Categories
                .FindAsync(updatedProduct.CategoryId);

            if (category == null)
            {
                return BadRequest(new
                {
                    message = "The selected category does not exist."
                });
            }

            // Update product information.
            product.Name = updatedProduct.Name.Trim();
            product.Description = updatedProduct.Description.Trim();
            product.Price = updatedProduct.Price;
            product.StockQuantity = updatedProduct.StockQuantity;
            product.ImageUrl = updatedProduct.ImageUrl.Trim();

            // Update category relationship and legacy category name.
            product.CategoryId = category.Id;
            product.Category = category.Name;

            try
            {
                await _context.SaveChangesAsync();

                _logger.LogInformation(
                    "Product {ProductId} was updated successfully.",
                    product.Id);

                var productResponse = new ProductResponseDto
                {
                    Id = product.Id,
                    Name = product.Name,
                    Description = product.Description,
                    Price = product.Price,
                    StockQuantity = product.StockQuantity,
                    ImageUrl = product.ImageUrl,
                    CategoryId = product.CategoryId,
                    Category = product.Category
                };

                return Ok(productResponse);
            }
            catch (DbUpdateException ex)
            {
                _logger.LogError(
                    ex,
                    "Database error while updating product {ProductId}.",
                    id);

                return StatusCode(
                    StatusCodes.Status500InternalServerError,
                    new
                    {
                        message = "Unable to update the product. Please try again."
                    });
            }
        }

        // DELETE: api/products/1
        // Admin only: Delete an existing product.
        [HttpDelete("{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteProduct(int id)
        {
            if (id <= 0)
            {
                return BadRequest(new
                {
                    message = "A valid product ID is required."
                });
            }

            var product = await _context.Products.FindAsync(id);

            if (product == null)
            {
                return NotFound(new
                {
                    message = "Product not found."
                });
            }

            try
            {
                _context.Products.Remove(product);

                await _context.SaveChangesAsync();

                _logger.LogInformation(
                    "Product {ProductId} was deleted successfully.",
                    id);

                return NoContent();
            }
            catch (DbUpdateException ex)
            {
                _logger.LogError(
                    ex,
                    "Database error while deleting product {ProductId}.",
                    id);

                return Conflict(new
                {
                    message = "This product could not be deleted because it may be associated with existing records."
                });
            }
        }
    }
}