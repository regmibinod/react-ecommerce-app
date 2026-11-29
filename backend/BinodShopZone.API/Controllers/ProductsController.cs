using Microsoft.AspNetCore.Mvc;
using BinodShopZone.API.Models;

namespace BinodShopZone.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductsController : ControllerBase
    {
        // Temporary in-memory product collection.
        private static readonly List<Product> products = new()
        {
            new Product
            {
                Id = 1,
                Name = "Laptop",
                Description = "High-performance laptop for everyday use.",
                Price = 1499.99m,
                StockQuantity = 10,
                ImageUrl = "https://example.com/laptop.jpg",
                Category = "Electronics"
            },

            new Product
            {
                Id = 2,
                Name = "Wireless Headphones",
                Description = "Comfortable wireless headphones.",
                Price = 129.99m,
                StockQuantity = 25,
                ImageUrl = "https://example.com/headphones.jpg",
                Category = "Electronics"
            },

            new Product
            {
                Id = 3,
                Name = "Office Chair",
                Description = "Ergonomic office chair.",
                Price = 249.99m,
                StockQuantity = 15,
                ImageUrl = "https://example.com/chair.jpg",
                Category = "Furniture"
            }
        };

        // GET: api/products
        // Retrieve all products.
        [HttpGet]
        public IActionResult GetAllProducts()
        {
            return Ok(products);
        }
        // GET: api/products/1
        // Retrieve a single product using its ID.
        [HttpGet("{id}")]
        public IActionResult GetProductById(int id)
        {
            // Find the product matching the requested ID.
            var product = products.FirstOrDefault(p => p.Id == id);

            // Return 404 if the product doesn't exist.
            if (product == null)
            {
                return NotFound();
            }

            // Return the matching product.
            return Ok(product);
        }
    }
}