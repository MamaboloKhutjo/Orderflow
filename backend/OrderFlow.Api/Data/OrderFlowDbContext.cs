using Microsoft.EntityFrameworkCore;
using OrderFlow.Api.Models;

namespace OrderFlow.Api.Data;

public class OrderFlowDbContext(DbContextOptions<OrderFlowDbContext> options) : DbContext(options)
{
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<OrderStatusHistory> OrderStatusHistory => Set<OrderStatusHistory>();
    public DbSet<StaffUser> StaffUsers => Set<StaffUser>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Order>(entity =>
        {
            entity.HasKey(o => o.Id);
            entity.Property(o => o.OrderNumber).HasMaxLength(32).IsRequired();
            entity.Property(o => o.Status).HasConversion<string>().HasMaxLength(20);
            entity.HasIndex(o => o.CreatedAtUtc);
            entity.HasMany(o => o.Items).WithOne().HasForeignKey(i => i.OrderId).OnDelete(DeleteBehavior.Cascade);
            entity.HasMany(o => o.History).WithOne().HasForeignKey(h => h.OrderId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<OrderItem>(entity =>
        {
            entity.HasKey(i => i.Id);
            entity.Property(i => i.Name).HasMaxLength(120).IsRequired();
            entity.Property(i => i.Instructions).HasMaxLength(500);
        });

        modelBuilder.Entity<OrderStatusHistory>(entity =>
        {
            entity.HasKey(h => h.Id);
            entity.Property(h => h.Status).HasConversion<string>().HasMaxLength(20);
            entity.Property(h => h.ChangedBy).HasMaxLength(100);
            entity.Property(h => h.Note).HasMaxLength(500);
        });

        modelBuilder.Entity<StaffUser>(entity =>
        {
            entity.HasKey(s => s.Id);
            entity.Property(s => s.Username).HasMaxLength(50).IsRequired();
            entity.HasIndex(s => s.Username).IsUnique();
            entity.Property(s => s.PasswordHash).IsRequired();
            entity.Property(s => s.DisplayName).HasMaxLength(100).IsRequired();
            entity.Property(s => s.Role).HasMaxLength(20).IsRequired();
        });
    }
}
