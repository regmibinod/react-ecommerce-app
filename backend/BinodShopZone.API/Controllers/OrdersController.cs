using BinodShopZone.API.Data;
using BinodShopZone.API.DTOs.Orders;
using BinodShopZone.API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BinodShopZone.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class OrdersController : ControllerBase
    {
        // Database context allows this controller to communicate with SQL Server.
        private readonly ApplicationDbContext _context;

        // Constructor injection: ASP.NET Core provides the database context.
        public OrdersController(ApplicationDbContext context)
        {
            _context = context;
        }

        // POST: api/orders
        // Create a new customer order.
        [HttpPost]
        public async Task<IActionResult> CreateOrder(CreateOrderDto orderDto)
        {
            // Start a database transaction so all order changes succeed or fail together.
            await using var transaction =
                await _context.Database.BeginTransactionAsync();

            try
            {
                // Prevent duplicate product IDs in a single order.
                if (orderDto.Items
                    .GroupBy(item => item.ProductId)
                    .Any(group => group.Count() > 1))
                {
                    return BadRequest(new
                    {
                        message = "Duplicate products are not allowed in the same order."
                    });
                }

                // Retrieve all requested products from SQL Server.
                var productIds = orderDto.Items
                    .Select(item => item.ProductId)
                    .ToList();

                var products = await _context.Products
                    .Where(product => productIds.Contains(product.Id))
                    .ToListAsync();

                // Make sure every requested product exists.
                if (products.Count != productIds.Count)
                {
                    return BadRequest(new
                    {
                        message = "One or more products are no longer available."
                    });
                }

                decimal subtotal = 0;

                // Store validated order items before saving the order.
                var orderItems = new List<OrderItem>();

                // Validate stock and calculate prices using database records.
                foreach (var requestedItem in orderDto.Items)
                {
                    var product = products.First(
                        product => product.Id == requestedItem.ProductId
                    );

                    // Prevent purchasing more than the available stock.
                    if (requestedItem.Quantity > product.StockQuantity)
                    {
                        return BadRequest(new
                        {
                            message = $"Insufficient stock for {product.Name}. Only {product.StockQuantity} available."
                        });
                    }

                    // Calculate the individual product total.
                    decimal lineTotal = product.Price * requestedItem.Quantity;

                    subtotal += lineTotal;

                    // Create an order item using trusted database information.
                    orderItems.Add(new OrderItem
                    {
                        ProductId = product.Id,
                        ProductName = product.Name,
                        ImageUrl = product.ImageUrl,
                        UnitPrice = product.Price,
                        Quantity = requestedItem.Quantity,
                        LineTotal = lineTotal
                    });

                    // Deduct the purchased quantity from inventory.
                    product.StockQuantity -= requestedItem.Quantity;
                }

                // Calculate shipping and final order total.
                decimal shippingCost = 20;
                decimal total = subtotal + shippingCost;

                // Create the main order record.
                var order = new Order
                {
                    FullName = orderDto.FullName,
                    Email = orderDto.Email,
                    Phone = orderDto.Phone,
                    Address = orderDto.Address,
                    City = orderDto.City,
                    Postcode = orderDto.Postcode,
                    Country = orderDto.Country,
                    Subtotal = subtotal,
                    ShippingCost = shippingCost,
                    Total = total,
                    Status = "Processing",
                    OrderDate = DateTime.UtcNow,
                    Items = orderItems
                };

                // Add the order to the database.
                await _context.Orders.AddAsync(order);

                // Save order, order items and stock changes together.
                await _context.SaveChangesAsync();

                // Commit the transaction after successful database saving.
                await transaction.CommitAsync();

                // Prepare the order response.
                var orderResponse = MapOrderToResponse(order);

                // Return 201 Created.
                return CreatedAtAction(
                    nameof(GetOrderById),
                    new { id = order.Id },
                    orderResponse
                );
            }
            catch (Exception)
            {
                // Roll back database changes if order creation fails.
                await transaction.RollbackAsync();

                return StatusCode(500, new
                {
                    message = "Unable to place your order. Please try again."
                });
            }
        }

        // GET: api/orders
        // Retrieve all customer orders.
        [HttpGet]
        public async Task<IActionResult> GetAllOrders()
        {
            var orders = await _context.Orders
                .Include(order => order.Items)
                .OrderByDescending(order => order.OrderDate)
                .ToListAsync();

            var orderResponses = orders
                .Select(MapOrderToResponse)
                .ToList();

            return Ok(orderResponses);
        }

        // GET: api/orders/1
        // Retrieve one customer order.
        [HttpGet("{id}")]
        public async Task<IActionResult> GetOrderById(int id)
        {
            var order = await _context.Orders
                .Include(order => order.Items)
                .FirstOrDefaultAsync(order => order.Id == id);

            if (order == null)
            {
                return NotFound(new
                {
                    message = "Order not found."
                });
            }

            return Ok(MapOrderToResponse(order));
        }

        // PUT: api/orders/1/status
        // Update an order's status.
        [HttpPut("{id}/status")]
        public async Task<IActionResult> UpdateOrderStatus(
            int id,
            OrderStatusUpdateDto statusDto)
        {
            // Normalise the requested status.
            string newStatus = statusDto.Status.Trim();

            // Only these four statuses are supported.
            var validStatuses = new[]
            {
                "Processing",
                "Shipped",
                "Delivered",
                "Cancelled"
            };

            if (!validStatuses.Contains(
                newStatus,
                StringComparer.OrdinalIgnoreCase))
            {
                return BadRequest(new
                {
                    message = "Invalid order status."
                });
            }

            // Use the standard status spelling.
            newStatus = validStatuses.First(
                status => status.Equals(
                    newStatus,
                    StringComparison.OrdinalIgnoreCase
                )
            );

            // Start a transaction because cancellation may also change stock.
            await using var transaction =
                await _context.Database.BeginTransactionAsync();

            try
            {
                // Retrieve the order and its items.
                var order = await _context.Orders
                    .Include(order => order.Items)
                    .FirstOrDefaultAsync(order => order.Id == id);

                if (order == null)
                {
                    return NotFound(new
                    {
                        message = "Order not found."
                    });
                }

                // Do nothing if the order already has the requested status.
                if (order.Status == newStatus)
                {
                    return Ok(MapOrderToResponse(order));
                }

                // Allow only valid order status transitions.
                bool isValidTransition =
                    (order.Status == "Processing" &&
                        (newStatus == "Shipped" || newStatus == "Cancelled"))
                    ||
                    (order.Status == "Shipped" &&
                        newStatus == "Delivered");

                if (!isValidTransition)
                {
                    return BadRequest(new
                    {
                        message = $"An order cannot change from {order.Status} to {newStatus}."
                    });
                }

                // Restore product stock when a Processing order is cancelled.
                if (newStatus == "Cancelled")
                {
                    var productIds = order.Items
                        .Select(item => item.ProductId)
                        .Distinct()
                        .ToList();

                    var products = await _context.Products
                        .Where(product => productIds.Contains(product.Id))
                        .ToListAsync();

                    // Restore the quantity purchased in each order item.
                    foreach (var item in order.Items)
                    {
                        var product = products.FirstOrDefault(
                            product => product.Id == item.ProductId
                        );

                        if (product == null)
                        {
                            return BadRequest(new
                            {
                                message = $"Product {item.ProductId} could not be found. Stock could not be restored."
                            });
                        }

                        product.StockQuantity += item.Quantity;
                    }
                }

                // Update the order status.
                order.Status = newStatus;

                // Save the status and any stock changes.
                await _context.SaveChangesAsync();

                // Commit the transaction after successful saving.
                await transaction.CommitAsync();

                return Ok(MapOrderToResponse(order));
            }
            catch (Exception)
            {
                // Roll back both status and stock changes if anything fails.
                await transaction.RollbackAsync();

                return StatusCode(500, new
                {
                    message = "Unable to update the order status. Please try again."
                });
            }
        }

        // Convert an order database entity into an API response DTO.
        private static OrderResponseDto MapOrderToResponse(Order order)
        {
            return new OrderResponseDto
            {
                Id = order.Id,
                FullName = order.FullName,
                Email = order.Email,
                Phone = order.Phone,
                Address = order.Address,
                City = order.City,
                Postcode = order.Postcode,
                Country = order.Country,
                Subtotal = order.Subtotal,
                ShippingCost = order.ShippingCost,
                Total = order.Total,
                Status = order.Status,
                OrderDate = order.OrderDate,

                Items = order.Items.Select(item => new OrderItemResponseDto
                {
                    ProductId = item.ProductId,
                    ProductName = item.ProductName,
                    ImageUrl = item.ImageUrl,
                    UnitPrice = item.UnitPrice,
                    Quantity = item.Quantity,
                    LineTotal = item.LineTotal
                }).ToList()
            };
        }
    }
}