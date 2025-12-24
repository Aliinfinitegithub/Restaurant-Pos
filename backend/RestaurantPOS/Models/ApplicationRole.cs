using Microsoft.AspNetCore.Identity;
using System.Collections.Generic;

namespace RestaurantPOS.Models
{
    public class ApplicationRole : IdentityRole
    {
        // Navigation property for Role–Permission relationship
        public virtual ICollection<RolePermission> RolePermissions { get; set; } = new List<RolePermission>();

        // Navigation property for User–Role relationship
        public virtual ICollection<IdentityUserRole<string>> UserRoles { get; set; } = new List<IdentityUserRole<string>>();

        // Optional: Add description or metadata for roles
        public string? Description { get; set; }
    }
}
