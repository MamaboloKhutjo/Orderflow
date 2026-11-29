namespace OrderFlow.Api.Models;

public class Order
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string OrderNumber { get; set; } = string.Empty;
    public OrderStatus Status { get; set; } = OrderStatus.New;
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime? AcceptedAtUtc { get; set; }
    public DateTime? PreparingAtUtc { get; set; }
    public DateTime? ReadyAtUtc { get; set; }
    public DateTime? CollectedAtUtc { get; set; }
    public DateTime? CancelledAtUtc { get; set; }
    public List<OrderItem> Items { get; set; } = [];
    public List<OrderStatusHistory> History { get; set; } = [];
}
