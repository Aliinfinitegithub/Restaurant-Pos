using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RestaurantPos.Models
{
    public class Expense
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(150)]
        public required string Title { get; set; }

        [Required]
        [Column(TypeName = "decimal(10,2)")]
        public decimal Amount { get; set; }

        // Foreign Key
        [Required]
        public int ExpenseTypeId { get; set; }

        // Navigation Property (so Include() works)
        [ForeignKey("ExpenseTypeId")]
        public ExpenseType? ExpenseType { get; set; }

        public string? Description { get; set; }

        [Required]
        public DateTime Date { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.Now;
    }
}
