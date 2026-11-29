using Microsoft.AspNetCore.Mvc;
using OrderFlow.Api.DTOs;
using OrderFlow.Api.Services;

namespace OrderFlow.Api.Controllers;

[ApiController]
[Route("api/display")]
public class DisplayController(OrdersService service) : ControllerBase
{
    [HttpGet("orders")]
    public async Task<IActionResult> GetOrders()
    {
        var orders = await service.GetAllAsync(true);
        var safe = orders.Where(o => o.Status is OrderFlow.Api.Models.OrderStatus.Preparing or OrderFlow.Api.Models.OrderStatus.Ready)
            .Select(o => new { o.OrderNumber, Status = o.Status.ToString(), o.CreatedAtUtc, o.ReadyAtUtc });
        return Ok(safe);
    }
}
