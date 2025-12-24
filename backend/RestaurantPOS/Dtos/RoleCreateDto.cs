using Microsoft.AspNetCore.Http;
using System.ComponentModel.DataAnnotations;

namespace RestaurantPOS.Dtos
{
    public class RoleCreateDto
    {
        [Required]
        public required string Name { get; set; }
        public List<string> Permissions { get; set; } = new List<string>();

    }
}
