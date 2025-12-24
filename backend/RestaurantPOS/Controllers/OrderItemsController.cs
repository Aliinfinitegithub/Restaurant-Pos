using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RestaurantPos.Models;
using RestaurantPOS.Data;
using RestaurantPOS.Models;

namespace RestaurantPos.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class OrderItemsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public OrderItemsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // ---------------- GET ALL ORDER ITEMS ----------------
        [HttpGet]
        public async Task<ActionResult<IEnumerable<OrderItem>>> GetOrderItems()
        {
            var items = await _context.OrderItems
                                      .Include(oi => oi.Order)
                                      .Include(oi => oi.Product)
                                      .OrderByDescending(oi => oi.Id)
                                      .ToListAsync();

            return Ok(items);
        }

        // ---------------- GET ORDER ITEM BY ID ----------------
        [HttpGet("{id}")]
        public async Task<ActionResult<OrderItem>> GetOrderItem(int id)
        {
            var orderItem = await _context.OrderItems
                                          .Include(oi => oi.Order)
                                          .Include(oi => oi.Product)
                                          .FirstOrDefaultAsync(oi => oi.Id == id);

            if (orderItem == null)
                return NotFound(new { message = "Order item not found." });

            return Ok(orderItem);
        }

        // ---------------- CREATE ORDER ITEM ----------------
        [HttpPost]
        public async Task<ActionResult<OrderItem>> CreateOrderItem([FromBody] OrderItem orderItem)
        {
            if (orderItem == null)
                return BadRequest(new { message = "Invalid order item data." });

            // Validate OrderId and ProductId
            var orderExists = await _context.Orders.AnyAsync(o => o.Id == orderItem.OrderId);
            var productExists = await _context.Products.AnyAsync(p => p.Id == orderItem.ProductId);

            if (!orderExists)
                return BadRequest(new { message = "Invalid OrderId." });

            if (!productExists)
                return BadRequest(new { message = "Invalid ProductId." });

            // Remove circular references to prevent EF tracking issues
            orderItem.Order = null;
            orderItem.Product = null;

            _context.OrderItems.Add(orderItem);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetOrderItem), new { id = orderItem.Id }, orderItem);
        }

        // ---------------- UPDATE ORDER ITEM ----------------
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateOrderItem(int id, [FromBody] OrderItem updatedItem)
        {
            if (id != updatedItem.Id)
                return BadRequest(new { message = "Order item ID mismatch." });

            var existingItem = await _context.OrderItems.FindAsync(id);
            if (existingItem == null)
                return NotFound(new { message = "Order item not found." });

            // Update fields
            existingItem.ProductId = updatedItem.ProductId;
            existingItem.Quantity = updatedItem.Quantity;
            existingItem.Price = updatedItem.Price;
            existingItem.Modifiers = updatedItem.Modifiers;

            await _context.SaveChangesAsync();
            return NoContent();
        }

        // ---------------- DELETE ORDER ITEM ----------------
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteOrderItem(int id)
        {
            var orderItem = await _context.OrderItems.FindAsync(id);
            if (orderItem == null)
                return NotFound(new { message = "Order item not found." });

            _context.OrderItems.Remove(orderItem);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // ---------------- GET ITEMS BY ORDER ----------------
        [HttpGet("order/{orderId}")]
        public async Task<ActionResult<IEnumerable<OrderItem>>> GetItemsByOrder(int orderId)
        {
            var items = await _context.OrderItems
                                      .Include(oi => oi.Product)
                                      .Where(oi => oi.OrderId == orderId)
                                      .ToListAsync();

            if (!items.Any())
                return NotFound(new { message = "No items found for this order." });

            return Ok(items);
        }
    }
}
