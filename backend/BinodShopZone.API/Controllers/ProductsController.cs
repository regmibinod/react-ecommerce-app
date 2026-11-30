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
        // Retrieve all products from SQL Server.
        [HttpGet]
        public async Task<IActionResult> GetAllProducts()
        {
            var products = await _context.Products.ToListAsync();

            return Ok(products);
        }

        // GET: api/products/1
        // Retrieve a single product using its ID.
        [HttpGet("{id}")]
        public async Task<IActionResult> GetProductById(int id)
        {
            // Find the product in the database using its primary key.
            var product = await _context.Products.FindAsync(id);

            // Return 404 if the product doesn't exist.
            if (product == null)
            {
                return NotFound();
            }

            return Ok(product);
        }

        // POST: api/products
        // Create and save a new product in SQL Server.
        [HttpPost]
        public async Task<IActionResult> CreateProduct(Product product)
        {
            // Add the new product to the database context.
            await _context.Products.AddAsync(product);

            // Save the new product permanently to SQL Server.
            await _context.SaveChangesAsync();

            // Return 201 Created with the new product's location.
            return CreatedAtAction(
                nameof(GetProductById),
                new { id = product.Id },
                product
            );
        }

        // PUT: api/products/1
        // Update an existing product in SQL Server.
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateProduct(int id, Product updatedProduct)
        {
            // Find the existing product using its ID.
            var product = await _context.Products.FindAsync(id);

            // Return 404 if the product doesn't exist.
            if (product == null)
            {
                return NotFound();
            }

            // Update the existing product properties.
            product.Name = updatedProduct.Name;
            product.Description = updatedProduct.Description;
            product.Price = updatedProduct.Price;
            product.StockQuantity = updatedProduct.StockQuantity;
            product.ImageUrl = updatedProduct.ImageUrl;
            product.Category = updatedProduct.Category;

            // Save the updated product to SQL Server.
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // DELETE: api/products/1
        // Delete an existing product from SQL Server.
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteProduct(int id)
        {
            // Find the product that matches the supplied ID.
            var product = await _context.Products.FindAsync(id);

            // Return 404 if the product doesn't exist.
            if (product == null)
            {
                return NotFound();
            }

            // Remove the product from the database context.
            _context.Products.Remove(product);

            // Permanently save the deletion to SQL Server.
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}