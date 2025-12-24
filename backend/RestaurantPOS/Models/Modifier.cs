using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RestaurantPos.Models
{
    public class Modifier
    {
        [Key]
        public int Id { get; set; }

        [Required, StringLength(100)]
        public required string Title { get; set; }

        [Required]
        public int IngredientId { get; set; }

        [ForeignKey("IngredientId")]
        public  Ingredient? Ingredient { get; set; }

        [Required, Column(TypeName = "decimal(10,2)")]
        public decimal Cost { get; set; }

        [Required, Column(TypeName = "decimal(10,2)")]
        public decimal Price { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
