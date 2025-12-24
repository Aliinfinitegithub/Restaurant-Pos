using System.ComponentModel.DataAnnotations;

namespace RestaurantPos.Models
{
    public class ServiceTable
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(50)]
        public required string Name { get; set; } // Table Name instead of TableNo

        [Required]
        [StringLength(50)]
        public required string Status { get; set; } // e.g. "Occupied", "Available"
    }
}
