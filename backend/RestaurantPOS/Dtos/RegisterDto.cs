namespace RestaurantPOS.Dtos
{
    public class RegisterDto
    {
        public string Username { get; set; } = null!;
        public string Email { get; set; } = null!;
        public string Password { get; set; } = null!;
        public string? RoleId { get; set; }   // send role by ID
        public string? Status { get; set; }
    }
}
