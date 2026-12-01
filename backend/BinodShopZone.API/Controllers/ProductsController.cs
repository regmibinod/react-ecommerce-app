using BinodShopZone.API.DTOs;
using Microsoft.AspNetCore.Mvc;
using BinodShopZone.API.Data;
using BinodShopZone.API.Models;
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
        // Retrieve all products.
        [HttpGet]
        public async Task<IActionResult> GetAllProducts()
        {
            // Retrieve all products from SQL Server.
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
        // Retrieve one product.
        [HttpGet("{id}")]
        public async Task<IActionResult> GetProductById(int id)
        {
            // Find the product using its ID.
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
        // Create a new product.
        [HttpPost]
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

                // Save the category relationship.
                CategoryId = category.Id,

                // Keep the existing category name for frontend compatibility.
                Category = category.Name
            };

            // Add the product to the database.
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

            // Return 201 Created.
            return CreatedAtAction(
                nameof(GetProductById),
                new { id = product.Id },
                productResponse
            );
        }

        // PUT: api/products/1
        // Update an existing product.
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateProduct(
            int id,
            UpdateProductDto updatedProduct)
        {
            // Find the existing product.
            var product = await _context.Products.FindAsync(id);

            if (product == null)
            {
                return NotFound();
            }

            // Find the newly selected category.
            var category = await _context.Categories
                .FindAsync(updatedProduct.CategoryId);

            // Reject invalid category IDs.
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
        // Delete an existing product.
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteProduct(int id)
        {
            // Find the product.
            var product = await _context.Products.FindAsync(id);

            if (product == null)
            {
                return NotFound();
            }

            // Remove the product.
            _context.Products.Remove(product);

            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}