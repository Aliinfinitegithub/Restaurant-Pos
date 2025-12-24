using System;
using System.ComponentModel.DataAnnotations;

namespace RestaurantPOS.Models
{
    public class PickupPoint
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(150)]
        public required string PlaceTitle { get; set; }

        [Required]
        [StringLength(100)]
        public required string PersonName { get; set; }

        [Required]
        [StringLength(20)]
        public required string Phone { get; set; }

        [Required]
        [StringLength(250)]
        public required string Address { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
