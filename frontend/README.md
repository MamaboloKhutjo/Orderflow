# OrderFlow Frontends

## Landing page, staff accounts and workspaces
The public landing page is at the repository root (`../index.html`). On first use, `login.html` guides the owner through creating the first administrator and shows the generated Staff ID and PIN. Administrators can then create staff accounts, assign till, kitchen and collection, or administrator roles, deactivate accounts, and reset PINs from the admin overview. Every account receives a generated Staff ID and PIN.

Till staff sign in to `till/`; kitchen and collection staff sign in to `station/`; administrators sign in to `admin/` and get navigation to all workspaces. The customer order display at `display/` is public and read-only. The apps share demo orders when served from the same origin.

Staff directory, PINs and order activity are stored in browser storage for this prototype. Browser-side role checks can be bypassed, and local storage is not a dependable audit log. Real staff access and auditing require server-side authentication, authorization and event storage.

Four static apps, styled as paper order tickets on a dark pass board.

| App | Who uses it | What it does |
|---|---|---|
| `till/` | Cashier (test only) | **Stand-in for the real POS.** The cashier taps what the customer asks for, takes payment, and the paid order is sent to the kitchen. Delete when the real POS is connected. |
| `station/` | Kitchen + collection | Incoming → Preparing → Ready ticket lanes. Accept stamps the ticket. The collection desk verifies the receipt number and confirms handover. |
| `display/` | Customers (screen) | Order received → Preparing → Ready to collect. |
| `admin/` | Manager | Live counts, average times, activity log. |

## Order flow
1. The customer tells the cashier what they want. The cashier rings it up on the **POS**, takes payment, and the **POS prints the customer's receipt** (OrderFlow does not print receipts).
2. Once the sale is **paid**, the order is sent to OrderFlow (see below). Nothing reaches the kitchen before payment.
3. It appears in **Station → Incoming** and on the **display** as "Order received". The kitchen accepts it (stamped ACCEPTED), prepares it and marks it ready.
4. The customer shows their POS receipt; the collection desk matches the receipt number to the package and confirms handover.

Statuses: `new` → `preparing` → `ready` → `collected`.

## Connecting the real POS
`js/store.js` is the only file that touches data. The POS integration has one job: when a sale is paid, call

```js
OrderStore.receive({ id: '<POS receipt/order number>', items: [{ q: 2, n: 'Dawg', p: 30 }], posRef: '<POS transaction id>' })
```

How the POS delivers that event depends on the POS: a webhook, polling its API, or a database/export hook. `id` must be a number that is **printed on the POS receipt** (receipt/order number): the kitchen, display and collection desk all use it, and the
collection desk matches it to the package. If the POS has no usable number on its receipt, we need another way to print one on it.
The screens are sized for short numbers (about 4 digits); if the POS numbers are long, we will show the last 4 digits or a daily counter.

To confirm once the POS name is known: does it have an API or webhooks; can it send the item list with each paid sale; and which number
prints on the receipt (and how long it is).

## Running
Serve the repository root (VS Code Live Server, or `python -m http.server`) and open the pages in separate tabs. They share demo data through
`localStorage`, so a sale at `till/` (which prints nothing) appears in `station/` and `display/`. If storage is blocked (some `file://` setups) each app
falls back to its own in-memory demo data.

## Notes
- Each app folder is self-contained (`css/common.css` + `js/store.js` are copies of `shared/`). Edit `shared/`, then copy into each app.
- The menu is the Rich Flavour menu (93 items) in `till/js/menu.js`. Photos are in `till/img/` (cropped from the printed menu).
  Once the POS is connected, the POS's own item list becomes the source of truth.
- No authentication or real backend yet.
