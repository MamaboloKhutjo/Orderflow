using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OrderFlow.Api.Data;
using OrderFlow.Api.Models;
using OrderFlow.Api.Services;

namespace OrderFlow.Api.Controllers;

[ApiController]
[Route("api/staff")]
[Authorize(Roles = "admin")]
public class StaffController(OrderFlowDbContext db, PasswordService passwords) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> List() => Ok(await db.StaffUsers.OrderBy(u => u.CreatedAtUtc).Select(u => new { u.Id, u.Username, u.DisplayName, u.Role, u.IsActive, u.CreatedAtUtc }).ToListAsync());

    [HttpPost]
    public async Task<IActionResult> Create(CreateStaffRequest request)
    {
        var username = request.Username.Trim();
        if (username.Length < 3 || request.Password.Length < 8 || !new[] { "admin", "till", "kitchen" }.Contains(request.Role.ToLower())) return BadRequest(new { message = "Username must be at least 3 characters, password at least 8 characters and role valid." });
        if (await db.StaffUsers.AnyAsync(u => u.Username.ToLower() == username.ToLower())) return Conflict(new { message = "Username already exists." });
        var user = new StaffUser { Username = username, DisplayName = request.DisplayName.Trim(), Role = request.Role.ToLower(), PasswordHash = passwords.HashPassword(username, request.Password), IsActive = true };
        db.StaffUsers.Add(user); await db.SaveChangesAsync();
        return Ok(new { user.Id, user.Username, user.DisplayName, user.Role, user.IsActive, user.CreatedAtUtc });
    }

    [HttpPatch("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, UpdateStaffRequest request)
    {
        var user = await db.StaffUsers.FindAsync(id); if (user is null) return NotFound();
        if (id.ToString() == User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value && (request.IsActive == false || request.Role != null && request.Role.ToLower() != user.Role)) return BadRequest(new { message = "You cannot disable or change your own role." });
        if (request.Role != null) { if (!new[] { "admin", "till", "kitchen" }.Contains(request.Role.ToLower())) return BadRequest(new { message = "Invalid role." }); user.Role = request.Role.ToLower(); }
        if (request.IsActive.HasValue) user.IsActive = request.IsActive.Value;
        if (request.DisplayName != null) user.DisplayName = request.DisplayName.Trim();
        if (user.Role == "admin" && !user.IsActive && await db.StaffUsers.CountAsync(u => u.Role == "admin" && u.IsActive) <= 1) return BadRequest(new { message = "At least one active administrator must remain." });
        await db.SaveChangesAsync(); return Ok(new { user.Id, user.Username, user.DisplayName, user.Role, user.IsActive, user.CreatedAtUtc });
    }

    [HttpPost("{id:guid}/reset-password")]
    public async Task<IActionResult> ResetPassword(Guid id, ResetStaffPasswordRequest request)
    {
        var user = await db.StaffUsers.FindAsync(id); if (user is null) return NotFound();
        if (request.Password.Length < 8) return BadRequest(new { message = "Password must be at least 8 characters." });
        user.PasswordHash = passwords.HashPassword(user.Username, request.Password); await db.SaveChangesAsync(); return NoContent();
    }
}

public record CreateStaffRequest(string Username, string DisplayName, string Role, string Password);
public record UpdateStaffRequest(string? DisplayName, string? Role, bool? IsActive);
public record ResetStaffPasswordRequest(string Password);
