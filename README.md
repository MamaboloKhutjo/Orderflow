# OrderFlow backend

The ASP.NET Core Web API project is in `OrderFlow.Api/` and targets .NET 10. It currently contains the initial API scaffold and a simple health endpoint at `GET /api/health`.

Run it from the repository root with:

```powershell
dotnet run --project backend/OrderFlow.Api
```

The current front end still uses browser storage. Authentication, role authorization, persistent staff accounts, order APIs, and durable audit logging have not been connected yet.
