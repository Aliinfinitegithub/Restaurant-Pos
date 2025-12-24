using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RestaurantPos.Models
{
    public class Ingredient
    {
        [Key]
        public int Id { get; set; }

        [Required, StringLength(100)]
        public required string Name { get; set; }

        [Required, Column(TypeName = "decimal(10,2)")]
        public decimal Cost { get; set; }

        [Required, Column(TypeName = "decimal(10,2)")]
        public decimal Price { get; set; }

        [Required, StringLength(50)]
        public required string Unit { get; set; }

        [Required]
        public decimal AvailableQty { get; set; }

        [Required]
        public decimal QtyAlert { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
