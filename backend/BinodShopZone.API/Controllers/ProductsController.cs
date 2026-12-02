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
        // Database context allows this controller to communicate with SQL Server.
        private readonly ApplicationDbContext _context;

        // Constructor injection: ASP.NET Core provides the database context.
        public ProductsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/products
        // Public endpoint: Anyone can retrieve all products.
        [HttpGet]
        [AllowAnonymous]
        public async Task<IActionResult> GetAllProducts()
        {
            var products = await _context.Products.ToListAsync();

            // Convert database entities into response DTOs.
            var productResponses = products.Select(product => new ProductResponseDto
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
        // Public endpoint: Anyone can retrieve one product.
        [HttpGet("{id}")]
        [AllowAnonymous]
        public async Task<IActionResult> GetProductById(int id)
        {
            var product = await _context.Products.FindAsync(id);

            if (product == null)
            {
                return NotFound();
            }

            // Convert the product into a response DTO.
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
        // Admin only: Create a new product.
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateProduct(CreateProductDto productDto)
        {
            // Find the selected category in the database.
            var category = await _context.Categories
                .FindAsync(productDto.CategoryId);

            // Prevent products from referencing a nonexistent category.
            if (category == null)
            {
                return BadRequest(new
                {
                    message = "The selected category does not exist."
                });
            }

            // Create a new product and connect it to the selected category.
            var product = new Product
            {
                Name = productDto.Name,
                Description = productDto.Description,
                Price = productDto.Price,
                StockQuantity = productDto.StockQuantity,
                ImageUrl = productDto.ImageUrl,

                CategoryId = category.Id,

                // Keep the existing category name for frontend compatibility.
                Category = category.Name
            };

            await _context.Products.AddAsync(product);

            await _context.SaveChangesAsync();

            // Prepare the response.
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

        // PUT: api/products/1
        // Admin only: Update an existing product.
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateProduct(
            int id,
            UpdateProductDto updatedProduct)
        {
            var product = await _context.Products.FindAsync(id);

            if (product == null)
            {
                return NotFound();
            }

            // Find the newly selected category.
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
            product.Name = updatedProduct.Name;
            product.Description = updatedProduct.Description;
            product.Price = updatedProduct.Price;
            product.StockQuantity = updatedProduct.StockQuantity;
            product.ImageUrl = updatedProduct.ImageUrl;

            // Update the category relationship.
            product.CategoryId = category.Id;

            // Keep the category name synchronised.
            product.Category = category.Name;

            await _context.SaveChangesAsync();

            // Prepare the updated product response.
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

        // DELETE: api/products/1
        // Admin only: Delete an existing product.
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteProduct(int id)
        {
            var product = await _context.Products.FindAsync(id);

            if (product == null)
            {
                return NotFound();
            }

            _context.Products.Remove(product);

            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}