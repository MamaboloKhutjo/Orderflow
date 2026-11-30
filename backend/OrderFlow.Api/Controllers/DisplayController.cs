using Microsoft.AspNetCore.Mvc;
using OrderFlow.Api.Services;

namespace OrderFlow.Api.Controllers;

[ApiController]
[Route("api/display")]
public class DisplayController(OrdersService service) : ControllerBase
{
    [HttpGet("orders")]
    public async Task<IActionResult> GetOrders()
    {
        var orders = await service.GetDisplayOrdersAsync();
        return Ok(orders);
    }
}
