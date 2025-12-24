using Microsoft.AspNetCore.Identity;
using System.Collections.Generic;

namespace RestaurantPOS.Models
{
    public class ApplicationUser : IdentityUser
    {
        // Navigation property for User–Role relationship
        public virtual ICollection<IdentityUserRole<string>> UserRoles { get; set; } = new List<IdentityUserRole<string>>();

        // Custom fields for your users
        public string? FullName { get; set; }
        public string? RoleName { get; set; }

        // Indicates whether the user account is active
        public bool IsActive { get; set; } = true;

        // Optional: textual status (e.g., "Active", "Inactive", "Suspended")
        public string? Status { get; set; }
    }
}
