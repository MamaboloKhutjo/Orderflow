using System.ComponentModel.DataAnnotations;

namespace OrderFlow.Api.DTOs;

public class CreateOrderRequest
{
    [Required, StringLength(32)]
    public string OrderNumber { get; set; } = string.Empty;

    [MinLength(1), MaxLength(50)]
    public List<CreateOrderItemRequest> Items { get; set; } = [];
}

public class CreateOrderItemRequest
{
    [Required, StringLength(120)]
    public string Name { get; set; } = string.Empty;

    [Range(1, 999)]
    public int Quantity { get; set; }

    [StringLength(500)]
    public string? Instructions { get; set; }
}
