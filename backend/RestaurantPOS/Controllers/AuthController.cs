using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using RestaurantPOS.Dtos;
using RestaurantPOS.Models;

namespace RestaurantPOS.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly RoleManager<ApplicationRole> _roleManager;

        public AuthController(UserManager<ApplicationUser> userManager, RoleManager<ApplicationRole> roleManager)
        {
            _userManager = userManager;
            _roleManager = roleManager;
        }

        // ===============================
        // 🔹 Register user with RoleID
        // ===============================
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterDto request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var existingUser = await _userManager.FindByEmailAsync(request.Email ?? "");
            if (existingUser != null) return BadRequest(new { message = "Email already in use" });

            var user = new ApplicationUser
            {
                UserName = request.Username ?? "",
                Email = request.Email ?? "",
                Status = request.Status ?? "Active"
            };

            var createUser = await _userManager.CreateAsync(user, request.Password ?? "");
            if (!createUser.Succeeded)
                return BadRequest(new { message = "User creation failed", errors = createUser.Errors.Select(e => e.Description) });

            // ✅ Assign role by RoleId safely
            if (!string.IsNullOrEmpty(request.RoleId))
            {
                var role = await _roleManager.FindByIdAsync(request.RoleId);

                if (role == null)
                    return BadRequest(new { message = "Invalid Role ID" });

                // Ensure role.Name is not null
                var roleName = role.Name;
                if (string.IsNullOrEmpty(roleName))
                    return BadRequest(new { message = "Role name is null" });

                var addRoleResult = await _userManager.AddToRoleAsync(user, roleName);
                if (!addRoleResult.Succeeded)
                    return BadRequest(new { message = "Adding role to user failed", errors = addRoleResult.Errors.Select(e => e.Description) });
            }

            return Ok(new { message = "User registered successfully" });
        }

        // ===============================
        // 🔹 Get all roles
        // ===============================
        //[HttpGet("/api/roles")]
        //public IActionResult GetRoles()
        //{
        //    // 1️⃣ Materialize roles first
        //    var rolesList = _roleManager.Roles.ToList();

        //    // 2️⃣ Project in memory
        //    var roles = rolesList.Select(r => new RoleDto
        //    {
        //        Id = r.Id,
        //        Name = r.Name ?? "",
        //        Permissions = !string.IsNullOrEmpty(r.Permissions)
        //                        ? r.Permissions.Split(",").ToList()
        //                        : new List<string>()
        //    }).ToList();

        //    return Ok(roles);
        //}

        // ===============================
        // 🔹 Login user
        // ===============================
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto dto)
        {
            var user = await _userManager.FindByNameAsync(dto.Username ?? "");
            if (user == null) return Unauthorized(new { message = "Invalid credentials" });

            var passwordValid = await _userManager.CheckPasswordAsync(user, dto.Password ?? "");
            if (!passwordValid) return Unauthorized(new { message = "Invalid credentials" });

            var roles = await _userManager.GetRolesAsync(user);
            var role = roles.FirstOrDefault() ?? "";

            return Ok(new { userId = user.Id, username = user.UserName, role, status = user.Status });
        }
    }
}
