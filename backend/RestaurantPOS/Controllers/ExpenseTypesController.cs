using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RestaurantPos.Models;
using RestaurantPOS.Data;

namespace RestaurantPos.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ExpenseTypesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ExpenseTypesController(ApplicationDbContext context)
        {
            _context = context;
        }

        // ============================
        // 🔹 GET: api/expensetypes
        // ============================
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ExpenseType>>> GetExpenseTypes()
        {
            return await _context.ExpenseTypes.ToListAsync();
        }

        // ============================
        // 🔹 GET: api/expensetypes/{id}
        // ============================
        [HttpGet("{id}")]
        public async Task<ActionResult<ExpenseType>> GetExpenseType(int id)
        {
            var expenseType = await _context.ExpenseTypes.FindAsync(id);

            if (expenseType == null)
                return NotFound(new { message = "ExpenseType not found." });

            return expenseType;
        }

        // ============================
        // 🔹 POST: api/expensetypes
        // ============================
        [HttpPost]
        public async Task<ActionResult<ExpenseType>> CreateExpenseType(ExpenseType expenseType)
        {
            _context.ExpenseTypes.Add(expenseType);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetExpenseType), new { id = expenseType.Id }, expenseType);
        }

        // ============================
        // 🔹 PUT: api/expensetypes/{id}
        // ============================
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateExpenseType(int id, ExpenseType expenseType)
        {
            if (id != expenseType.Id)
                return BadRequest(new { message = "ExpenseType ID mismatch." });

            _context.Entry(expenseType).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!ExpenseTypeExists(id))
                    return NotFound(new { message = "ExpenseType not found." });
                else
                    throw;
            }

            return NoContent();
        }

        // ============================
        // 🔹 DELETE: api/expensetypes/{id}
        // ============================
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteExpenseType(int id)
        {
            var expenseType = await _context.ExpenseTypes.FindAsync(id);
            if (expenseType == null)
                return NotFound(new { message = "ExpenseType not found." });

            _context.ExpenseTypes.Remove(expenseType);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private bool ExpenseTypeExists(int id)
        {
            return _context.ExpenseTypes.Any(e => e.Id == id);
        }
    }
}
