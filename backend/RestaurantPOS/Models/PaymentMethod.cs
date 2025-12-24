using System;
using System.ComponentModel.DataAnnotations;

namespace RestaurantPos.Models
{
    public class PaymentMethod
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(100)]
        public required string Name { get; set; }
    }
}
