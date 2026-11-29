# OrderFlow

The public landing page is `index.html` at the repository root for GitHub Pages. The rest of the static browser app and the .NET backend are separated into folders:

- `frontend/` — staff sign-in, till, kitchen/collection station, customer display, manager overview, and shared front-end assets.
- `backend/OrderFlow.Api/` — ASP.NET Core Web API project targeting .NET 10.

## Run the front end

Serve the repository root from a local web server so the landing page and all app routes share one origin. For example:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000/`.

## Run the backend

From the repository root:

```powershell
dotnet run --project backend/OrderFlow.Api
```

The scaffold includes `GET /api/health`. The front end and backend are not connected yet; the front-end accounts and order data still live in browser storage.
