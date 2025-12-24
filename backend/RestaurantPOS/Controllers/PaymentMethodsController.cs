using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RestaurantPos.Models;
using RestaurantPOS.Data;
using RestaurantPOS.Models;

namespace RestaurantPOS.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PaymentMethodsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public PaymentMethodsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<PaymentMethod>>> Get()
        {
            return await _context.PaymentMethods.ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<PaymentMethod>> Get(int id)
        {
            var method = await _context.PaymentMethods.FindAsync(id);
            if (method == null) return NotFound(new { message = "Payment method not found" });
            return method;
        }

        [HttpPost]
        public async Task<ActionResult<PaymentMethod>> Post(PaymentMethod method)
        {
            _context.PaymentMethods.Add(method);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(Get), new { id = method.Id }, method);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Put(int id, PaymentMethod method)
        {
            if (id != method.Id) return BadRequest(new { message = "ID mismatch" });

            _context.Entry(method).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.PaymentMethods.Any(m => m.Id == id))
                    return NotFound(new { message = "Payment method not found" });
                throw;
            }

            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var method = await _context.PaymentMethods.FindAsync(id);
            if (method == null) return NotFound(new { message = "Payment method not found" });

            _context.PaymentMethods.Remove(method);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
