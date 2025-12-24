using System;
using System.ComponentModel.DataAnnotations;

namespace RestaurantPos.Models
{
    public class ExpenseType
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(100)]
        public required string Name { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
