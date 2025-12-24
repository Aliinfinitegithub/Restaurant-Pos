using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RestaurantPos.Models;
using RestaurantPOS.Data;

namespace RestaurantPos.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ModifiersController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ModifiersController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/modifiers
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Modifier>>> GetModifiers()
        {
            return await _context.Modifiers
                                 .Include(m => m.Ingredient)
                                 .ToListAsync();
        }

        // GET: api/modifiers/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<Modifier>> GetModifier(int id)
        {
            var modifier = await _context.Modifiers
                                         .Include(m => m.Ingredient)
                                         .FirstOrDefaultAsync(m => m.Id == id);

            if (modifier == null)
                return NotFound(new { message = "Modifier not found." });

            return modifier;
        }

        // POST: api/modifiers
        [HttpPost]
        public async Task<ActionResult<Modifier>> CreateModifier([FromBody] Modifier modifier)
        {
            // Validate the model
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            // Check if Ingredient exists
            if (!_context.Ingredients.Any(i => i.Id == modifier.IngredientId))
                return BadRequest(new { message = "Invalid IngredientId." });

            // Add modifier
            _context.Modifiers.Add(modifier);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetModifier), new { id = modifier.Id }, modifier);
        }

        // PUT: api/modifiers/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateModifier(int id, [FromBody] Modifier modifier)
        {
            // ID mismatch check
            if (id != modifier.Id)
                return BadRequest(new { message = "ID mismatch." });

            // Validate model
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            // Check Ingredient
            if (!_context.Ingredients.Any(i => i.Id == modifier.IngredientId))
                return BadRequest(new { message = "Invalid IngredientId." });

            _context.Entry(modifier).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.Modifiers.Any(m => m.Id == id))
                    return NotFound(new { message = "Modifier not found." });
                else
                    throw;
            }

            return NoContent();
        }

        // DELETE: api/modifiers/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteModifier(int id)
        {
            var modifier = await _context.Modifiers.FindAsync(id);
            if (modifier == null)
                return NotFound(new { message = "Modifier not found." });

            _context.Modifiers.Remove(modifier);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
