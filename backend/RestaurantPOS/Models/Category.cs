using System.ComponentModel.DataAnnotations;

namespace RestaurantPOS.Models
{
    public class Category
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;

        [StringLength(500)]
        public string? Description { get; set; }

        public bool Status { get; set; } = true; // Active / Inactive

        public string? Image { get; set; } // Image path
    }
}
