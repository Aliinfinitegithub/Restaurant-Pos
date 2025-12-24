using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RestaurantPos.Models;
using RestaurantPOS.Data;

namespace RestaurantPos.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ExpensesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ExpensesController(ApplicationDbContext context)
        {
            _context = context;
        }

        // ✅ GET: api/expenses
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Expense>>> GetExpenses()
        {
            var expenses = await _context.Expenses
                .Include(e => e.ExpenseType)
                .OrderByDescending(e => e.CreatedAt)
                .ToListAsync();

            return Ok(expenses);
        }

        // ✅ GET: api/expenses/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<Expense>> GetExpense(int id)
        {
            var expense = await _context.Expenses
                .Include(e => e.ExpenseType)
                .FirstOrDefaultAsync(e => e.Id == id);

            if (expense == null)
                return NotFound(new { message = "Expense not found." });

            return Ok(expense);
        }

        // ✅ POST: api/expenses
        [HttpPost]
        public async Task<IActionResult> PostExpense([FromBody] Expense expense)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            // Set default CreatedAt
            expense.CreatedAt = DateTime.Now;

            // Check ExpenseTypeId validity
            if (!_context.ExpenseTypes.Any(et => et.Id == expense.ExpenseTypeId))
                return BadRequest(new { message = "Invalid ExpenseTypeId." });

            _context.Expenses.Add(expense);
            await _context.SaveChangesAsync();

            return Ok(expense);
        }

        // ✅ PUT: api/expenses/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateExpense(int id, [FromBody] Expense expense)
        {
            if (id != expense.Id)
                return BadRequest(new { message = "Expense ID mismatch." });

            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (!_context.ExpenseTypes.Any(et => et.Id == expense.ExpenseTypeId))
                return BadRequest(new { message = "Invalid ExpenseTypeId." });

            var existingExpense = await _context.Expenses.FindAsync(id);
            if (existingExpense == null)
                return NotFound(new { message = "Expense not found." });

            existingExpense.Title = expense.Title;
            existingExpense.Amount = expense.Amount;
            existingExpense.Description = expense.Description;
            existingExpense.ExpenseTypeId = expense.ExpenseTypeId;
            existingExpense.Date = expense.Date;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // ✅ DELETE: api/expenses/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteExpense(int id)
        {
            var expense = await _context.Expenses.FindAsync(id);
            if (expense == null)
                return NotFound(new { message = "Expense not found." });

            _context.Expenses.Remove(expense);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
