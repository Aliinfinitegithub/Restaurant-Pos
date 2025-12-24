using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RestaurantPOS.Data;
using RestaurantPos.Models;

namespace RestaurantPOS.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ServiceTablesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        public ServiceTablesController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/servicetables
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ServiceTable>>> GetServiceTables()
        {
            return await _context.ServiceTables.ToListAsync();
        }

        // GET: api/servicetables/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<ServiceTable>> GetServiceTable(int id)
        {
            var table = await _context.ServiceTables.FindAsync(id);
            if (table == null) return NotFound(new { message = "Service table not found." });
            return table;
        }

        // POST: api/servicetables
        [HttpPost]
        public async Task<ActionResult<ServiceTable>> CreateServiceTable(ServiceTable table)
        {
            _context.ServiceTables.Add(table);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetServiceTable), new { id = table.Id }, table);
        }

        // PUT: api/servicetables/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateServiceTable(int id, ServiceTable table)
        {
            if (id != table.Id) return BadRequest(new { message = "ID mismatch." });

            _context.Entry(table).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.ServiceTables.Any(t => t.Id == id)) return NotFound(new { message = "Service table not found." });
                throw;
            }

            return NoContent();
        }

        // DELETE: api/servicetables/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteServiceTable(int id)
        {
            var table = await _context.ServiceTables.FindAsync(id);
            if (table == null) return NotFound(new { message = "Service table not found." });

            _context.ServiceTables.Remove(table);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
