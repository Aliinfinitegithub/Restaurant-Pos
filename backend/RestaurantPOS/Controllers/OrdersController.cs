using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RestaurantPOS.Data;
using RestaurantPOS.Dtos;
using RestaurantPOS.Models;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace RestaurantPOS.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class OrdersController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public OrdersController(ApplicationDbContext context)
        {
            _context = context;
        }

        // ---------------- GET ALL ORDERS ----------------
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Order>>> GetOrders()
        {
            var orders = await _context.Orders
                .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
                .OrderByDescending(o => o.CreatedAt)
                .ToListAsync();

            return Ok(orders);
        }

        // ---------------- GET ORDER BY ID ----------------
        [HttpGet("{id}")]
        public async Task<ActionResult<Order>> GetOrder(int id)
        {
            var order = await _context.Orders
                .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null)
                return NotFound(new { message = "Order not found." });

            return Ok(order);
        }

        // ---------------- CREATE ORDER ----------------
        [HttpPost]
        public async Task<ActionResult<Order>> CreateOrder([FromBody] Order order)
        {
            if (order == null || order.OrderItems == null || !order.OrderItems.Any())
                return BadRequest(new { message = "Order must contain at least one item." });

            // Validate ProductIds exist in DB
            var productIds = order.OrderItems.Select(i => i.ProductId).ToList();
            var existingProducts = await _context.Products
                .Where(p => productIds.Contains(p.Id))
                .Select(p => p.Id)
                .ToListAsync();

            // Remove invalid products automatically
            var invalidIds = productIds.Except(existingProducts).ToList();
            order.OrderItems = order.OrderItems
                .Where(i => existingProducts.Contains(i.ProductId))
                .ToList();

            if (!order.OrderItems.Any())
                return BadRequest(new { message = "All products in the order are invalid." });

            // Clean navigation properties
            foreach (var item in order.OrderItems)
            {
                item.Product = null;
                item.Order = null;
            }

            // Calculate totals
            decimal subtotal = order.OrderItems.Sum(i => i.Price * i.Quantity);
            decimal tax = subtotal * 0.05m;
            order.Subtotal = subtotal;
            order.Tax = tax;
            order.Total = subtotal + tax - order.Discount;
            order.Status = "Pending";
            order.CreatedAt = System.DateTime.UtcNow;

            _context.Orders.Add(order);
            await _context.SaveChangesAsync();

            // Return invalid product IDs info as well
            if (invalidIds.Any())
            {
                return CreatedAtAction(nameof(GetOrder), new { id = order.Id }, new
                {
                    order,
                    removedProductIds = invalidIds
                });
            }

            return CreatedAtAction(nameof(GetOrder), new { id = order.Id }, order);
        }

        // ---------------- COMPLETE ORDER ----------------
        [HttpPut("complete/{id}")]
        public async Task<IActionResult> CompleteOrder(int id)
        {
            var order = await _context.Orders
                .Include(o => o.OrderItems)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null)
                return NotFound(new { message = "Order not found." });

            order.Status = "Completed";
            await _context.SaveChangesAsync();

            return Ok(order);
        }

        // ---------------- DELETE ORDER ----------------
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteOrder(int id)
        {
            var order = await _context.Orders
                .Include(o => o.OrderItems)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null)
                return NotFound(new { message = "Order not found." });

            if (order.OrderItems != null && order.OrderItems.Any())
                _context.OrderItems.RemoveRange(order.OrderItems);

            _context.Orders.Remove(order);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
