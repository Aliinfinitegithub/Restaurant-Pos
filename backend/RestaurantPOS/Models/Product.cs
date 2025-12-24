using System.ComponentModel.DataAnnotations;

namespace RestaurantPOS.Models
{
    public class Product
    {
        public int Id { get; set; }
        public int CategoryId { get; set; }

        [Required]
        public string Name { get; set; } = string.Empty;  // ✅ default to avoid null warning

        public string? ImageUrl { get; set; }


        [Required]
        public decimal Price { get; set; }
    }
}
