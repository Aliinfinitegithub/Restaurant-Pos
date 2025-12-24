using Microsoft.AspNetCore.Http;
using System.ComponentModel.DataAnnotations;

namespace RestaurantPOS.Dtos
{
    public class UserDto
    {

        public string? Id { get; set; }           // User ID (nullable for create)
        public string? UserName { get; set; }     // Username
        public string? Email { get; set; }        // Email
        public string? Status { get; set; } = "Active"; // Default Active
        public string? RoleName { get; set; }     // Role name
        public string? RoleId { get; set; }       // Role ID
        public string? Password { get; set; }


    }
}
