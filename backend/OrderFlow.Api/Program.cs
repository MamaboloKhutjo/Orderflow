using Microsoft.EntityFrameworkCore;
using OrderFlow.Api.Data;
using OrderFlow.Api.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddDbContext<OrderFlowDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("OrderFlow")));
builder.Services.AddScoped<OrdersService>();
builder.Services.AddCors(options => options.AddPolicy("Frontends", policy => policy
    .WithOrigins(builder.Configuration.GetSection("FrontendOrigins").Get<string[]>() ?? [])
    .AllowAnyHeader().AllowAnyMethod()));

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors("Frontends");
app.MapControllers();
app.MapGet("/api/health", () => Results.Ok(new { status = "healthy", service = "OrderFlow API", timestampUtc = DateTime.UtcNow }));
app.Run();
