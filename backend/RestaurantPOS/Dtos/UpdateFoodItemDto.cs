using Microsoft.AspNetCore.Http;

namespace RestaurantPos.DTOs
{
    public class UpdateFoodItemDto
    {
        public string Name { get; set; } = string.Empty;
        public int CategoryId { get; set; }
        public string Description { get; set; } = string.Empty;
        public decimal Cost { get; set; }
        public decimal Price { get; set; }
        public IFormFile? ImageFile { get; set; }
    }
}
