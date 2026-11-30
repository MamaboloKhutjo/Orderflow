using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace OrderFlow.Api.Data;

public class OrderFlowDbContextFactory : IDesignTimeDbContextFactory<OrderFlowDbContext>
{
    public OrderFlowDbContext CreateDbContext(string[] args)
    {
        var optionsBuilder = new DbContextOptionsBuilder<OrderFlowDbContext>();

        var connectionString = Environment.GetEnvironmentVariable("ConnectionStrings__OrderFlow")
            ?? "Host=localhost;Database=OrderFlow;Username=postgres;Password=placeholder";

        optionsBuilder.UseNpgsql(connectionString);

        return new OrderFlowDbContext(optionsBuilder.Options);
    }
}
