using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RestaurantPOS.Models;

namespace RestaurantPOS.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ChefsController : ControllerBase
    {
        private readonly UserManager<ApplicationUser> _userManager;

        public ChefsController(UserManager<ApplicationUser> userManager)
        {
            _userManager = userManager;
        }

        // ✅ GET: api/chefs — get all users where role = Chef
        [HttpGet]
        public async Task<IActionResult> GetChefs()
        {
            var users = await _userManager.Users.ToListAsync();

            var chefs = new List<object>();

            foreach (var user in users)
            {
                var roles = await _userManager.GetRolesAsync(user);
                if (roles.Contains("Chef"))
                {
                    chefs.Add(new
                    {
                        id = user.Id,
                        name = user.UserName,
                        email = user.Email
                    });
                }
            }

            return Ok(chefs);
        }
    }
}
