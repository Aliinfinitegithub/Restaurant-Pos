using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RestaurantPOS.Data;
using RestaurantPOS.Dtos;
using RestaurantPOS.Models;

namespace RestaurantPOS.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class RolesController : ControllerBase
    {
        private readonly RoleManager<ApplicationRole> _roleManager;
        private readonly ApplicationDbContext _context;

        public RolesController(RoleManager<ApplicationRole> roleManager, ApplicationDbContext context)
        {
            _roleManager = roleManager;
            _context = context;
        }

        // ==================== GET ALL ROLES ====================
        [HttpGet]
        public async Task<IActionResult> GetRoles()
        {
            try
            {
                var roles = await _context.Roles
                    .Include(r => r.RolePermissions)
                        .ThenInclude(rp => rp.Permission)
                    .Select(r => new
                    {
                        id = r.Id,
                        name = r.Name,
                        permissions = r.RolePermissions
                                        .Where(rp => rp.Permission != null)
                                        .Select(rp => rp.Permission!.Name)
                                        .ToList()
                    })
                    .ToListAsync();

                return Ok(roles);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Server error", error = ex.Message });
            }
        }

        // ==================== GET ROLE BY ID ====================
        [HttpGet("{id}")]
        public async Task<IActionResult> GetRole(string id)
        {
            try
            {
                var role = await _context.Roles
                    .Include(r => r.RolePermissions)
                        .ThenInclude(rp => rp.Permission)
                    .FirstOrDefaultAsync(r => r.Id == id);

                if (role == null)
                    return NotFound(new { message = "Role not found." });

                return Ok(new
                {
                    id = role.Id,
                    name = role.Name,
                    permissions = role.RolePermissions
                                        .Where(rp => rp.Permission != null)
                                        .Select(rp => rp.Permission!.Name)
                                        .ToList()
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Server error", error = ex.Message });
            }
        }

        // ==================== CREATE ROLE ====================
        [HttpPost]
        public async Task<IActionResult> CreateRole([FromBody] RoleCreateDto dto)
        {
            try
            {
                ModelState.Remove("Permission");
                if (!ModelState.IsValid)
                {
                    // Return validation errors to frontend
                    return BadRequest(ModelState);
                }
                if (string.IsNullOrWhiteSpace(dto.Name))
                    return BadRequest(new { message = "Role name is required!!!!." });

                if (await _roleManager.RoleExistsAsync(dto.Name))
                    return BadRequest(new { message = "Role already exists." });

                // 1️⃣ Create role first
                var role = new ApplicationRole
                {
                    Name = dto.Name,
                    NormalizedName = dto.Name.ToUpper()
                };

                var result = await _roleManager.CreateAsync(role);
                if (!result.Succeeded)
                    return BadRequest(new { message = "Failed to create role.", errors = result.Errors });

                // 2️⃣ Add RolePermissions separately
                if (dto.Permissions != null && dto.Permissions.Count > 0)
                {
                    foreach (var permName in dto.Permissions.Distinct())
                    {
                        var permission = await _context.Permissions.FirstOrDefaultAsync(p => p.Name == permName);
                        if (permission != null)
                        {
                            _context.RolePermissions.Add(new RolePermission
                            {
                                RoleId = role.Id,
                                PermissionId = permission.Id
                            });
                        }
                    }
                    await _context.SaveChangesAsync();
                }

                return Ok(new
                {
                    id = role.Id,
                    name = role.Name,
                    permissions = dto.Permissions ?? new List<string>()
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Server error", error = ex.Message });
            }
        }

        // ==================== UPDATE ROLE ====================
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateRole(string id, [FromBody] RoleCreateDto dto)
        {
            try
            {
                var role = await _context.Roles
                    .Include(r => r.RolePermissions)
                    .FirstOrDefaultAsync(r => r.Id == id);

                if (role == null)
                    return NotFound(new { message = "Role not found." });

                role.Name = dto.Name;
                role.NormalizedName = dto.Name.ToUpper();

                // Remove old permissions
                _context.RolePermissions.RemoveRange(role.RolePermissions);

                // Add new permissions
                if (dto.Permissions != null && dto.Permissions.Count > 0)
                {
                    foreach (var permName in dto.Permissions.Distinct())
                    {
                        var permission = await _context.Permissions.FirstOrDefaultAsync(p => p.Name == permName);
                        if (permission != null)
                        {
                            _context.RolePermissions.Add(new RolePermission
                            {
                                RoleId = role.Id,
                                PermissionId = permission.Id
                            });
                        }
                    }
                }

                await _context.SaveChangesAsync();

                return Ok(new
                {
                    id = role.Id,
                    name = role.Name,
                    permissions = dto.Permissions ?? new List<string>()
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Server error", error = ex.Message });
            }
        }

        // ==================== DELETE ROLE ====================
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteRole(string id)
        {
            try
            {
                var role = await _roleManager.FindByIdAsync(id);
                if (role == null)
                    return NotFound(new { message = "Role not found." });

                var rolePerms = await _context.RolePermissions.Where(rp => rp.RoleId == id).ToListAsync();
                _context.RolePermissions.RemoveRange(rolePerms);
                await _context.SaveChangesAsync();

                var result = await _roleManager.DeleteAsync(role);
                if (!result.Succeeded)
                    return BadRequest(new { message = "Failed to delete role.", errors = result.Errors });

                return Ok(new { message = "Role deleted successfully." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Server error", error = ex.Message });
            }
        }
    }
}
