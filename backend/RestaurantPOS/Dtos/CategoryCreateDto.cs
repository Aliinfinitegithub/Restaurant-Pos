using Microsoft.AspNetCore.Http;
using System.ComponentModel.DataAnnotations;

namespace RestaurantPOS.Dtos
{
    public class CategoryCreateDto
    {
        [Required]
        public required string Name { get; set; }

        public string Description { get; set; } = "";

        public bool Status { get; set; } = true;

        [Required]
        public required IFormFile ImageFile { get; set; }
    }
}
