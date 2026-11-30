# OrderFlow

**A digital restaurant order and kitchen workflow management system.**

OrderFlow is a web-based application developed as part of the **Samsung Innovation Internship 2027 entry assignment**. It explores how software can improve order communication, workflow visibility and coordination between restaurant order management and kitchen operations.

The project was inspired by an operational process observed at **RichFlavor in Pretoria Central, South Africa**, where order information is traditionally communicated from the till to the kitchen or collection area.

OrderFlow explores a digital alternative to this workflow.

---

## Problem Statement

In restaurant environments where order information is communicated using physical order slips or manual processes, staff may need to relay information between the ordering point and kitchen.

This type of workflow can present operational challenges, including:

- Delays in communicating orders.
- Difficulty tracking order progress.
- Potential miscommunication between staff.
- Limited visibility into the status of orders.
- Coordination challenges between order management and kitchen operations.

OrderFlow was developed to explore how a digital system could improve the management and visibility of restaurant orders.

## Proposed Solution

OrderFlow provides a digital interface for managing orders and monitoring their progress through a restaurant workflow.

The system is designed to provide a centralised view of order information, support order-status management and make order progress visible through the application's interfaces.

The project focuses on practical workflow management, usability and demonstrating how a software solution can address an operational problem.

---

## Order Workflow

Orders are represented through a workflow that includes the following statuses:

- **New** — newly received orders.
- **Accepted** — orders acknowledged for processing.
- **Preparing** — orders currently being prepared.
- **Ready** — orders ready for collection.

This workflow provides visibility into the progression of orders through the restaurant process.

## Live Application

**Application:** [OrderFlow](https://mamabolokhutjo.github.io/Orderflow/index.html)

The application is deployed and available for evaluation.

> Evaluator login credentials are provided separately in the evaluator guide and are intentionally not published in this repository.

## Suggested Evaluation Process

1. Open the live application using the link above.
2. Sign in using the evaluator credentials provided separately.
3. Explore the available order-management functionality.
4. Create or interact with test orders where supported.
5. Review the order workflow and status progression.
6. Explore the customer-facing order display.
7. Navigate through the available application features.

---

## Project Context

OrderFlow was developed in the context of an operational workflow observed at RichFlavor, located in Pretoria Central, South Africa.

The project exploration involved approaching the establishment, communicating with individuals associated with the business and seeking to understand the existing ordering environment.

This engagement helped provide real-world context to the problem being explored and informed the direction of the solution.

The establishment engagement is documented separately as supporting evidence for the internship entry assignment.

The project does not claim formal commercial adoption or production deployment by the establishment.

---

## Technology Stack

### Frontend

The frontend is deployed through GitHub Pages.

### Backend

The backend API project is built using ASP.NET Core Web API and targets **.NET 10**.

The backend currently contains the initial API scaffold and a health endpoint:

`GET /api/health`

The backend is not yet integrated with the current frontend workflow.

---

## Backend Development

The backend project is located in:

`backend/OrderFlow.Api/`

The backend is currently at an initial scaffold stage. The current frontend continues to use browser storage for its application workflow.

The following backend capabilities are not yet connected to the current frontend:

- Authentication and role-based authorisation.
- Persistent staff accounts.
- Order APIs.
- Durable audit logging.

These components represent areas for further development and integration.

### Running the Backend Locally

**Requirement:** .NET 10 SDK.

From the repository root, run:

```powershell
dotnet run --project backend/OrderFlow.Api
```

The API includes the health endpoint:

```http
GET /api/health
```

---

## Repository Structure

The repository contains the OrderFlow frontend and backend development project.

The backend API project is located in:

```text
backend/
└── OrderFlow.Api/
```

---

## Project Status

OrderFlow is a working application deployed for evaluation.

The deployed application has been tested using the dedicated evaluator account to validate access and the implemented application workflow.

The backend API is under development and has not yet been integrated with the current frontend.

Future development may include API integration, persistent storage, authentication, role-based access control, audit logging and further improvements to the restaurant workflow.

---

## Repository

**GitHub repository:** [OrderFlow](https://github.com/MamaboloKhutjo/Orderflow)

---

## About This Project

OrderFlow was developed as a practical demonstration of software development, problem-solving, product thinking and the application of technology to an operational challenge.

The project forms part of the **Samsung Innovation Internship 2027 entry assignment**.
