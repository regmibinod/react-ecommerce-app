using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Http;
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
        [ProducesResponseType(StatusCodes.Status200OK)]
        public IActionResult GetAllProducts()
        {
            return Ok(products);
        }

        // GET: api/products/{id}
        // Retrieve a single product using its ID.
        [HttpGet("{id}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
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

        // POST: api/products
        // Create a new product.
        [HttpPost]
        [ProducesResponseType(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public IActionResult CreateProduct([FromBody] Product product)
        {
            // Generate a new unique ID.
            // Handle an empty collection safely.
            product.Id = products.Count == 0
                ? 1
                : products.Max(p => p.Id) + 1;

            // Add the new product to our collection.
            products.Add(product);

            // Return 201 Created with the new product's location.
            return CreatedAtAction(
                nameof(GetProductById),
                new { id = product.Id },
                product
            );
        }

        // PUT: api/products/{id}
        // Update an existing product using its ID.
        [HttpPut("{id}")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public IActionResult UpdateProduct(int id, [FromBody] Product updatedProduct)
        {
            // Find the existing product using its ID.
            var product = products.FirstOrDefault(p => p.Id == id);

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

            // Return 204 No Content after successful update.
            return NoContent();
        }

        // DELETE: api/products/{id}
        // Delete an existing product using its ID.
        [HttpDelete("{id}")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public IActionResult DeleteProduct(int id)
        {
            // Find the product that matches the supplied ID.
            var product = products.FirstOrDefault(p => p.Id == id);

            // Return 404 if the product doesn't exist.
            if (product == null)
            {
                return NotFound();
            }

            // Remove the product from the collection.
            products.Remove(product);

            // Return 204 No Content after successful deletion.
            return NoContent();
        }
    }
}