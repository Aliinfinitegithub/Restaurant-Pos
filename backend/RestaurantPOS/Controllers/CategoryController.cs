using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RestaurantPOS.Data;
using RestaurantPOS.Models;
using RestaurantPOS.Dtos;

namespace RestaurantPOS.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CategoryController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public CategoryController(ApplicationDbContext context)
        {
            _context = context;
        }

        // Helper: Get full absolute URL for images (null-safe)
        private string? GetAbsoluteUrl(string? relativePath)
        {
            if (string.IsNullOrWhiteSpace(relativePath) || HttpContext == null || HttpContext.Request == null)
                return null;

            var request = HttpContext.Request;
            return $"{request.Scheme}://{request.Host}{relativePath}";
        }

        // GET: api/category
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Category>>> GetCategories()
        {
            var categories = await _context.Categories.ToListAsync();

            // Update image paths to absolute URLs (null-safe)
            categories.ForEach(c =>
            {
                c.Image = GetAbsoluteUrl(c.Image) ?? string.Empty;
            });

            return Ok(categories);
        }

        // GET: api/category/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<Category>> GetCategory(int id)
        {
            var category = await _context.Categories.FindAsync(id);
            if (category == null)
                return NotFound(new { message = "Category not found." });

            category.Image = GetAbsoluteUrl(category.Image) ?? string.Empty;
            return Ok(category);
        }

        // POST: api/category
        [HttpPost]
        public async Task<IActionResult> CreateCategory([FromForm] CategoryCreateDto dto)
        {
            var uploadsFolder = Path.Combine("wwwroot", "uploads");
            if (!Directory.Exists(uploadsFolder))
                Directory.CreateDirectory(uploadsFolder);

            var fileName = Path.GetFileName(dto.ImageFile.FileName);
            var filePath = Path.Combine(uploadsFolder, fileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await dto.ImageFile.CopyToAsync(stream);
            }

            var category = new Category
            {
                Name = dto.Name,
                Description = dto.Description,
                Status = dto.Status,
                Image = "/uploads/" + fileName
            };

            _context.Categories.Add(category);
            await _context.SaveChangesAsync();

            // Return absolute URL
            category.Image = GetAbsoluteUrl(category.Image) ?? string.Empty;
            return Ok(category);
        }

        // PUT: api/category/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateCategory(int id, [FromForm] CategoryUpdateDto dto)
        {
            var category = await _context.Categories.FindAsync(id);
            if (category == null)
                return NotFound(new { message = "Category not found." });

            category.Name = dto.Name ?? category.Name;
            category.Description = dto.Description ?? category.Description;
            category.Status = dto.Status;

            if (dto.ImageFile != null)
            {
                var uploadsFolder = Path.Combine("wwwroot", "uploads");
                if (!Directory.Exists(uploadsFolder))
                    Directory.CreateDirectory(uploadsFolder);

                var fileName = Path.GetFileName(dto.ImageFile.FileName);
                var filePath = Path.Combine(uploadsFolder, fileName);

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await dto.ImageFile.CopyToAsync(stream);
                }

                category.Image = "/uploads/" + fileName;
            }

            await _context.SaveChangesAsync();

            // Return absolute URL
            category.Image = GetAbsoluteUrl(category.Image) ?? string.Empty;

            return Ok(new { message = "Category updated successfully.", category });
        }

        // DELETE: api/category/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteCategory(int id)
        {
            var category = await _context.Categories.FindAsync(id);
            if (category == null)
                return NotFound(new { message = "Category not found." });

            _context.Categories.Remove(category);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Category deleted successfully." });
        }
    }
}
