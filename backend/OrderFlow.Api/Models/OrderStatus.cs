namespace OrderFlow.Api.Models;

public enum OrderStatus
{
    New = 0,
    Accepted = 1,
    Preparing = 2,
    Ready = 3,
    Collected = 4,
    Cancelled = 5
}
