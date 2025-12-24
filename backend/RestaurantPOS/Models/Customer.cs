using System.ComponentModel.DataAnnotations;

namespace RestaurantPos.Models
{
    public class Customer
    {
        [Key]
        public int Id { get; set; }  // Primary key

        [Required]
        [StringLength(100)]
        public required string Name { get; set; }  // Customer name

        [EmailAddress]
        [StringLength(150)]
        public string? Email { get; set; }  // Optional email

        [StringLength(20)]
        public string? Phone { get; set; }  // Optional phone number

        [StringLength(250)]
        public string? Address { get; set; }  // Optional address
    }
}
