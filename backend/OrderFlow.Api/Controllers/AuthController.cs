using Microsoft.AspNetCore.RateLimiting;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OrderFlow.Api.Data;
using OrderFlow.Api.DTOs;
using OrderFlow.Api.Services;

namespace OrderFlow.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController(
    OrderFlowDbContext dbContext,
    PasswordService passwordService,
    TokenService tokenService) : ControllerBase
{
    [HttpPost("login")]
    [EnableRateLimiting("login")]
    public async Task<IActionResult> Login(LoginRequest request)
    {
        var username = request.Username.Trim();

        var user = await dbContext.StaffUsers
            .SingleOrDefaultAsync(u => u.Username == username);

        if (user is null || !user.IsActive ||
            !passwordService.VerifyPassword(
                user.Username,
                user.PasswordHash,
                request.Password))
        {
            return Unauthorized(new
            {
                message = "Invalid username or password."
            });
        }

        var token = tokenService.GenerateToken(user);

        return Ok(new
        {
            token,
            expiresIn = 28800,
            user = new
            {
                user.Id,
                user.Username,
                user.DisplayName,
                user.Role
            }
        });
    }
}
