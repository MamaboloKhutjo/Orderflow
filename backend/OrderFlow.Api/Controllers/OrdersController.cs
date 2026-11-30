using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.RateLimiting;
using OrderFlow.Api.DTOs;
using OrderFlow.Api.Models;
using OrderFlow.Api.Services;

namespace OrderFlow.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/orders")]
public class OrdersController(OrdersService service) : ControllerBase
{
    [HttpPost]
    [AllowAnonymous]
    [EnableRateLimiting("orders")]
    public async Task<ActionResult<OrderResponse>> Create(CreateOrderRequest request)
    {
        var order = await service.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { id = order.Id }, OrderResponse.From(order));
    }

    [HttpGet]
    [Authorize(Roles = "till,kitchen,admin")]
    public async Task<ActionResult<IEnumerable<OrderResponse>>> GetAll([FromQuery] bool activeOnly = false) =>
        Ok((await service.GetAllAsync(activeOnly)).Select(OrderResponse.From));

    [HttpGet("{id:guid}")]
    [Authorize(Roles = "till,kitchen,admin")]
    public async Task<ActionResult<OrderResponse>> GetById(Guid id)
    {
        var order = await service.GetAsync(id);
        return order is null ? NotFound() : Ok(OrderResponse.From(order));
    }

    [HttpPatch("{id:guid}/accept")]
    [Authorize(Roles = "till,admin")]
    public Task<IActionResult> Accept(Guid id) => Transition(id, OrderStatus.Accepted);

    [HttpPatch("{id:guid}/prepare")]
    [Authorize(Roles = "kitchen,admin")]
    public Task<IActionResult> Prepare(Guid id) => Transition(id, OrderStatus.Preparing);

    [HttpPatch("{id:guid}/ready")]
    [Authorize(Roles = "kitchen,admin")]
    public Task<IActionResult> Ready(Guid id) =>
        Transition(id, OrderStatus.Ready, "Marked ready; package identification and placement to be confirmed by kitchen staff.");

    [HttpPatch("{id:guid}/collect")]
    [Authorize(Roles = "till,kitchen,admin")]
    public Task<IActionResult> Collect(Guid id) => Transition(id, OrderStatus.Collected);

    private async Task<IActionResult> Transition(Guid id, OrderStatus target, string? note = null)
    {
        var changedBy = User.Identity?.Name ?? "Unknown";
        var (order, error) = await service.TransitionAsync(id, target, note, changedBy);
        if (order is null) return NotFound(new { message = error });
        if (error is not null) return Conflict(new { message = error, currentStatus = order.Status.ToString() });
        return Ok(OrderResponse.From(order));
    }
}
