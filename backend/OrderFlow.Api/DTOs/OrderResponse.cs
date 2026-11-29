using OrderFlow.Api.Models;

namespace OrderFlow.Api.DTOs;

public class OrderResponse
{
    public Guid Id { get; set; }
    public string OrderNumber { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAtUtc { get; set; }
    public DateTime? AcceptedAtUtc { get; set; }
    public DateTime? PreparingAtUtc { get; set; }
    public DateTime? ReadyAtUtc { get; set; }
    public DateTime? CollectedAtUtc { get; set; }
    public List<OrderItemResponse> Items { get; set; } = [];
    public List<OrderHistoryResponse> History { get; set; } = [];

    public static OrderResponse From(Order order) => new()
    {
        Id = order.Id,
        OrderNumber = order.OrderNumber,
        Status = order.Status.ToString(),
        CreatedAtUtc = order.CreatedAtUtc,
        AcceptedAtUtc = order.AcceptedAtUtc,
        PreparingAtUtc = order.PreparingAtUtc,
        ReadyAtUtc = order.ReadyAtUtc,
        CollectedAtUtc = order.CollectedAtUtc,
        Items = order.Items.Select(i => new OrderItemResponse { Name = i.Name, Quantity = i.Quantity, Instructions = i.Instructions }).ToList(),
        History = order.History.OrderBy(h => h.ChangedAtUtc).Select(h => new OrderHistoryResponse { Status = h.Status.ToString(), ChangedAtUtc = h.ChangedAtUtc, Note = h.Note }).ToList()
    };
}

public class OrderItemResponse
{
    public string Name { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public string? Instructions { get; set; }
}

public class OrderHistoryResponse
{
    public string Status { get; set; } = string.Empty;
    public DateTime ChangedAtUtc { get; set; }
    public string? Note { get; set; }
}
