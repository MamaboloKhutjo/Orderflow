using Microsoft.EntityFrameworkCore;
using OrderFlow.Api.Data;
using OrderFlow.Api.DTOs;
using OrderFlow.Api.Models;

namespace OrderFlow.Api.Services;

public class OrdersService(OrderFlowDbContext db)
{
    public async Task<Order> CreateAsync(CreateOrderRequest request)
    {
        var order = new Order
        {
            OrderNumber = request.OrderNumber.Trim(),
            Items = request.Items.Select(i => new OrderItem
            {
                Name = i.Name.Trim(),
                Quantity = i.Quantity,
                Instructions = i.Instructions?.Trim()
            }).ToList()
        };

        order.History.Add(new OrderStatusHistory
        {
            Status = OrderStatus.New,
            Note = "Order received"
        });

        db.Orders.Add(order);
        await db.SaveChangesAsync();
        return order;
    }

    public Task<List<Order>> GetAllAsync(bool activeOnly = false)
    {
        var query = db.Orders
            .Include(o => o.Items)
            .Include(o => o.History)
            .AsQueryable();

        if (activeOnly)
            query = query.Where(o => o.Status != OrderStatus.Collected);

        return query.OrderBy(o => o.CreatedAtUtc).ToListAsync();
    }

    public Task<List<DisplayOrderDto>> GetDisplayOrdersAsync()
    {
        return db.Orders
            .Where(o => o.Status == OrderStatus.New ||
                    o.Status == OrderStatus.Accepted ||
                    o.Status == OrderStatus.Preparing ||
                    o.Status == OrderStatus.Ready)
            .OrderBy(o => o.CreatedAtUtc)
            .Select(o => new DisplayOrderDto
            {
                OrderNumber = o.OrderNumber,
                Status = o.Status.ToString(),
                CreatedAtUtc = o.CreatedAtUtc,
                ReadyAtUtc = o.ReadyAtUtc
            })
            .ToListAsync();
    }

    public Task<Order?> GetAsync(Guid id) =>
        db.Orders
            .Include(o => o.Items)
            .Include(o => o.History)
            .FirstOrDefaultAsync(o => o.Id == id);

    public async Task<(Order? Order, string? Error)> TransitionAsync(
        Guid id, OrderStatus target, string? note = null, string? changedBy = null)
    {
        var order = await GetAsync(id);

        if (order is null)
            return (null, "Order not found.");

        if (!IsAllowed(order.Status, target))
            return (order, $"Cannot change order from {order.Status} to {target}.");

        var now = DateTime.UtcNow;
        order.Status = target;

        switch (target)
        {
            case OrderStatus.Accepted:
                order.AcceptedAtUtc = now;
                break;
            case OrderStatus.Preparing:
                order.PreparingAtUtc = now;
                break;
            case OrderStatus.Ready:
                order.ReadyAtUtc = now;
                break;
            case OrderStatus.Collected:
                order.CollectedAtUtc = now;
                break;
        }

        db.OrderStatusHistory.Add(new OrderStatusHistory
        {
            OrderId = order.Id,
            Status = target,
            ChangedAtUtc = now,
            Note = note,
            ChangedBy = changedBy
        });

        await db.SaveChangesAsync();
        return (order, null);
    }

    private static bool IsAllowed(OrderStatus current, OrderStatus target) => target switch
    {
        OrderStatus.Accepted => current == OrderStatus.New,
        OrderStatus.Preparing => current == OrderStatus.Accepted,
        OrderStatus.Ready => current == OrderStatus.Preparing,
        OrderStatus.Collected => current == OrderStatus.Ready,
        _ => false
    };
}
