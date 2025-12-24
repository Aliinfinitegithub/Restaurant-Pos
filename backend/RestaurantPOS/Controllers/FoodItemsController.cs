using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;
using RestaurantPos.Models;
using RestaurantPOS.Data;
using RestaurantPOS.DTOs;
using RestaurantPOS.Models;

namespace RestaurantPOS.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class FoodItemsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IWebHostEnvironment _env;
        private readonly string _imageFolder;

        public FoodItemsController(ApplicationDbContext context, IWebHostEnvironment env)
        {
            _context = context;
            _env = env;
            _imageFolder = Path.Combine(_env.WebRootPath, "images", "food");
            if (!Directory.Exists(_imageFolder)) Directory.CreateDirectory(_imageFolder);
        }

        // ---------------- HELPER: Get full absolute URL ----------------
        private string GetAbsoluteUrl(string? relativePath)
        {
            if (string.IsNullOrWhiteSpace(relativePath))
                return string.Empty;

            var request = HttpContext.Request;
            return $"{request.Scheme}://{request.Host}{relativePath}";
        }

        // ---------------- GET ALL FOOD ITEMS ----------------
        [HttpGet]
        public async Task<IActionResult> GetAllFoodItems()
        {
            var items = await _context.FoodItems
                .Include(f => f.CategoryRef)
                .ToListAsync();

            items.ForEach(f => f.ImageUrl = GetAbsoluteUrl(f.ImageUrl));

            return Ok(new { success = true, data = items });
        }

        // ---------------- GET SINGLE FOOD ITEM ----------------
        [HttpGet("{id}")]
        public async Task<IActionResult> GetFoodItem(int id)
        {
            var item = await _context.FoodItems
                .Include(f => f.CategoryRef)
                .FirstOrDefaultAsync(f => f.Id == id);

            if (item == null)
                return NotFound(new { success = false, message = "Food item not found." });

            item.ImageUrl = GetAbsoluteUrl(item.ImageUrl);
            return Ok(new { success = true, data = item });
        }

        // ---------------- CREATE FOOD ITEM ----------------
        [HttpPost]
        public async Task<IActionResult> CreateFoodItem([FromForm] FoodItemDto dto)
        {
            var category = await _context.Categories.FindAsync(dto.CategoryId);
            if (category == null)
                return BadRequest(new { success = false, message = "Category not found." });

            var foodItem = new FoodItem
            {
                Name = dto.Name,
                Description = dto.Description,
                Cost = dto.Cost,
                Price = dto.Price,
                CategoryId = dto.CategoryId
            };

            if (dto.ImageFile != null)
            {
                var fileName = $"{Guid.NewGuid()}{Path.GetExtension(dto.ImageFile.FileName)}";
                var filePath = Path.Combine(_imageFolder, fileName);
                await using var stream = new FileStream(filePath, FileMode.Create);
                await dto.ImageFile.CopyToAsync(stream);

                foodItem.ImageUrl = $"/images/food/{fileName}";
            }

            _context.FoodItems.Add(foodItem);
            await _context.SaveChangesAsync();

            foodItem.ImageUrl = GetAbsoluteUrl(foodItem.ImageUrl);
            return Ok(new { success = true, data = foodItem });
        }

        // ---------------- UPDATE FOOD ITEM ----------------
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateFoodItem(int id, [FromForm] FoodItemDto dto)
        {
            var foodItem = await _context.FoodItems.FindAsync(id);
            if (foodItem == null)
                return NotFound(new { success = false, message = "Food item not found." });

            foodItem.Name = dto.Name;
            foodItem.Description = dto.Description;
            foodItem.Cost = dto.Cost;
            foodItem.Price = dto.Price;
            foodItem.CategoryId = dto.CategoryId;

            if (dto.ImageFile != null)
            {
                var fileName = $"{Guid.NewGuid()}{Path.GetExtension(dto.ImageFile.FileName)}";
                var filePath = Path.Combine(_imageFolder, fileName);
                await using var stream = new FileStream(filePath, FileMode.Create);
                await dto.ImageFile.CopyToAsync(stream);

                foodItem.ImageUrl = $"/images/food/{fileName}";
            }

            await _context.SaveChangesAsync();

            foodItem.ImageUrl = GetAbsoluteUrl(foodItem.ImageUrl);
            return Ok(new { success = true, data = foodItem });
        }

        // ---------------- DELETE FOOD ITEM ----------------
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteFoodItem(int id)
        {
            var foodItem = await _context.FoodItems.FindAsync(id);
            if (foodItem == null)
                return NotFound(new { success = false, message = "Food item not found." });

            _context.FoodItems.Remove(foodItem);
            await _context.SaveChangesAsync();
            return Ok(new { success = true, message = "Deleted successfully." });
        }
    }
}
