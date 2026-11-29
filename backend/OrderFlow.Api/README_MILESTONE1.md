# OrderFlow API — Milestone 1

Orders API foundation: PostgreSQL persistence, EF Core, order creation/retrieval, validated status transitions and order history.

## Prerequisites
- .NET 10 SDK
- PostgreSQL 16+ (or compatible)

## Configure
Update the `OrderFlow` connection string in `appsettings.json`, or use environment variables (recommended):

```bash
export ConnectionStrings__OrderFlow='Host=localhost;Port=5432;Database=orderflow;Username=orderflow_app;Password=YOUR_PASSWORD'
```

Create a PostgreSQL database and user, for example from `psql` as an administrator:

```sql
CREATE USER orderflow_app WITH PASSWORD 'choose-a-strong-password';
CREATE DATABASE orderflow OWNER orderflow_app;
```

## Run and create schema
From the `OrderFlow.Api` directory:

```bash
dotnet restore
dotnet tool install --global dotnet-ef --version 10.0.0
dotnet ef migrations add InitialOrders

dotnet ef database update
dotnet run
```

Swagger is available in Development at the URL printed by `dotnet run` (usually `/swagger`). Health endpoint: `/api/health`.

## Routes
- `POST /api/orders`
- `GET /api/orders?activeOnly=true`
- `GET /api/orders/{id}`
- `PATCH /api/orders/{id}/accept`
- `PATCH /api/orders/{id}/prepare`
- `PATCH /api/orders/{id}/ready`
- `PATCH /api/orders/{id}/collect`
- `PATCH /api/orders/{id}/cancel`
- `GET /api/display/orders`

## Example order request

```json
{
  "orderNumber": "0007",
  "items": [
    { "name": "Chicken burger", "quantity": 2, "instructions": "No onion" },
    { "name": "Chips", "quantity": 1 }
  ]
}
```

## Status flow
New -> Accepted -> Preparing -> Ready -> Collected

Cancellation is permitted from New, Accepted, or Preparing. Invalid transitions return HTTP 409. Order numbers are strings to preserve leading zeroes. Internal IDs are GUIDs.

## Notes / limitations
- This is an initial development milestone. Authentication/authorization, SignalR, POS integration, duplicate order-number policy, user attribution, robust error handling and production secrets management are not implemented yet.
- CORS origins are configured in `FrontendOrigins`; adjust for your local frontend ports and eventual deployed domains.
- The display endpoint returns order numbers and statuses only, not item details.
- The `/ready` action note is an instruction-level reminder, not a verified physical workflow attestation.
