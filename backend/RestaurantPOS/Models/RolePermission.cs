using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RestaurantPOS.Models
{
    public class RolePermission
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public string RoleId { get; set; } = null!;  // FK to ApplicationRole

        [ForeignKey("RoleId")]
        public ApplicationRole? Role { get; set; }   // nullable navigation

        [Required]
        public int PermissionId { get; set; }        // FK to Permission

        [ForeignKey("PermissionId")]
       
        public Permission? Permission { get; set; } // nullable navigation
    }
}
