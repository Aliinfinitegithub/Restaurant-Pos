using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RestaurantPOS.Data;
using RestaurantPOS.Dtos;
using RestaurantPOS.Models;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace RestaurantPOS.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UsersController : ControllerBase
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly RoleManager<ApplicationRole> _roleManager;

        public UsersController(UserManager<ApplicationUser> userManager, RoleManager<ApplicationRole> roleManager)
        {
            _userManager = userManager;
            _roleManager = roleManager;
        }

        // ✅ GET: api/users — Return all users with their role name
        [HttpGet]
        public async Task<IActionResult> GetUsers()
        {
            var users = await _userManager.Users.ToListAsync();
            var userDtos = new List<UserDto>();

            foreach (var user in users)
            {
                var roles = await _userManager.GetRolesAsync(user);
                user.RoleName = roles.FirstOrDefault(); // ✅ Map RoleName for frontend

                userDtos.Add(new UserDto
                {
                    Id = user.Id,
                    UserName = user.UserName,
                    Email = user.Email,
                    Status = user.Status,
                    RoleName = user.RoleName // ✅ send it in DTO
                });
            }

            return Ok(userDtos);
        }

        // ✅ GET: api/users/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetUser(string id)
        {
            var user = await _userManager.FindByIdAsync(id);
            if (user == null)
                return NotFound(new { message = "User not found." });

            var roles = await _userManager.GetRolesAsync(user);
            user.RoleName = roles.FirstOrDefault();

            return Ok(new
            {
                user.Id,
                user.UserName,
                user.Email,
                user.RoleName,
                user.Status
            });
        }

        // ✅ POST: api/users — Create a new user
        [HttpPost]
        public async Task<IActionResult> CreateUser([FromBody] UserDto dto)
        {
            if (dto == null)
                return BadRequest(new { message = "Request body is null." });

            if (string.IsNullOrWhiteSpace(dto.UserName))
                return BadRequest(new { message = "UserName is required." });
            if (string.IsNullOrWhiteSpace(dto.Email))
                return BadRequest(new { message = "Email is required." });
            if (string.IsNullOrWhiteSpace(dto.Password))
                return BadRequest(new { message = "Password is required." });
            if (string.IsNullOrWhiteSpace(dto.RoleId))
                return BadRequest(new { message = "RoleId is required." });

            var role = await _roleManager.FindByIdAsync(dto.RoleId);
            if (role == null)
                return BadRequest(new { message = "Invalid RoleId." });

            var user = new ApplicationUser
            {
                UserName = dto.UserName,
                Email = dto.Email,
                Status = dto.Status ?? "Active"
            };

            var result = await _userManager.CreateAsync(user, dto.Password!);
            if (!result.Succeeded)
                return BadRequest(result.Errors);

            await _userManager.AddToRoleAsync(user, role.Name!);

            return Ok(new { message = "User created successfully.", userId = user.Id });
        }

        // ✅ PUT: api/users/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateUser(string id, [FromBody] UserDto dto)
        {
            if (dto == null)
                return BadRequest("Request body is null.");

            if (string.IsNullOrWhiteSpace(dto.RoleId))
                return BadRequest("RoleId is required.");

            var user = await _userManager.FindByIdAsync(id);
            if (user == null)
                return NotFound("User not found.");

            var role = await _roleManager.FindByIdAsync(dto.RoleId);
            if (role == null)
                return BadRequest("Invalid RoleId.");

            user.UserName = dto.UserName ?? user.UserName;
            user.Email = dto.Email ?? user.Email;
            user.Status = dto.Status ?? user.Status;

            var updateResult = await _userManager.UpdateAsync(user);
            if (!updateResult.Succeeded)
                return BadRequest(updateResult.Errors);

            // Remove existing roles and assign the new one
            var currentRoles = await _userManager.GetRolesAsync(user);
            if (currentRoles.Any())
            {
                var removeResult = await _userManager.RemoveFromRolesAsync(user, currentRoles);
                if (!removeResult.Succeeded)
                    return BadRequest(removeResult.Errors);
            }

            await _userManager.AddToRoleAsync(user, role.Name!);

            var userRoles = await _userManager.GetRolesAsync(user);
            user.RoleName = userRoles.FirstOrDefault();

            return Ok(new
            {
                message = "User updated successfully.",
                user = new
                {
                    user.Id,
                    user.UserName,
                    user.Email,
                    user.Status,
                    RoleName = user.RoleName
                }
            });
        }

        // ✅ DELETE: api/users/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteUser(string id)
        {
            var user = await _userManager.FindByIdAsync(id);
            if (user == null)
                return NotFound(new { message = "User not found." });

            var result = await _userManager.DeleteAsync(user);
            if (!result.Succeeded)
                return BadRequest(result.Errors);

            return Ok(new { message = "User deleted successfully." });
        }
    }
}
