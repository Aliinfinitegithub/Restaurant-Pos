using RestaurantPOS.Models;
using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace RestaurantPos.Models
{
    public class FoodItem
    {
        [Key]
        public int Id { get; set; }

        [Required, StringLength(100)]
        public string Name { get; set; } = string.Empty;

        [Required, StringLength(500)]
        public string Description { get; set; } = string.Empty;

        [Required, Column(TypeName = "decimal(10,2)")]
        public decimal Cost { get; set; }

        [Required, Column(TypeName = "decimal(10,2)")]
        public decimal Price { get; set; }

        // FIX: Return "imageUrl" to frontend
        [JsonPropertyName("imageUrl")]
        public string? ImageUrl { get; set; } // <-- Must exist

        [Required]
        public int CategoryId { get; set; }

        [ForeignKey("CategoryId")]
        public Category? CategoryRef { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
