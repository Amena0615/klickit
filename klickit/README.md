# Klickit — Travel Management System for International Visitors

CS-414 Software Design and Architecture · Fall 2026 · Mr. Asim Irshad

| Name | Roll number |
|---|---|
| Amena Babar | F2024-0615 |
| Fatima Mushtaq | F2024-0773 |
| Alizeh Abid | F2024-0562 |
| Anam Babar | F2024-0617 |

A frontend-only web app with five portals: Tourist, Hotel Manager, Transport Provider, Tour Guide and Admin. There is no server or database. Data starts in JSON seed files and every change is kept in the browser's localStorage.

---

## How to run

The pages load JSON files with `fetch`, so they must be opened through a small local web server. Double-clicking `index.html` will **not** work.

1. Install **VS Code** and the **Live Server** extension (Extensions icon on the left → search "Live Server" → Install).
2. Open the project folder in VS Code (**File → Open Folder** → choose `klickit`).
3. In the file list on the left, right-click **`index.html`** → **Open with Live Server**.
4. The browser opens the login page. Click a demo account to fill the form, then **Sign in**.

### Demo accounts

| Portal | Email | Password |
|---|---|---|
| Tourist | tourist@klickit.pk | tourist123 |
| Hotel Manager | hotel@klickit.pk | hotel123 |
| Transport Provider | transport@klickit.pk | transport123 |
| Tour Guide | guide@klickit.pk | guide123 |
| Admin | admin@klickit.pk | admin123 |
| Hotel Manager (waiting for approval) | pending.hotel@klickit.pk | hotel123 |

To try the cross-tab updates: open the Admin portal in one tab and any portal in a second tab of the same browser. Press **Advance demo clock by 1 day** in Admin and watch the other tab change.

### How to run the unit tests

1. Install **Node.js** (LTS) from nodejs.org.
2. In VS Code open a terminal (**Terminal → New Terminal**).
3. Type `npm test` and press Enter.

---

## Architecture

**Style: Layered architecture, with an event bus for cross-portal updates (layered + event-driven).**

```mermaid
flowchart TB
  subgraph UI["Presentation layer (portals/*.html + src/ui)"]
    T[Tourist] --- H[Hotel Manager] --- R[Transport Provider] --- G[Tour Guide] --- A[Admin]
  end
  subgraph SVC["Service layer (src/services) — business rules live here"]
    AUTH[AuthService] --- BOOK[BookingService] --- OTHER[Other services]
  end
  subgraph DATA["Data layer (src/data)"]
    REPO[Repositories] --> STORE[Storage adapter: localStorage]
    REPO --> SEED[JSON seed files]
  end
  BUS[(EventBus + BroadcastChannel)]
  CLOCK[DemoClock]
  UI --> SVC --> DATA
  SVC -- publish --> BUS -- notify --> UI
  SVC --> CLOCK
```

Rules every member follows:

1. **Screens never touch storage.** Screen → service → repository → storage.
2. **Business rules never sit in screens.** Screens only show data and call services.
3. **Every service method is `async` and starts with `await simulateNetwork();`**
4. **Errors are `AppError`s** with one of four codes: `INVALID_INPUT`, `NOT_ALLOWED`, `NOT_FOUND`, `CONFLICT`.
5. **"Today" is always `app.clock.now()`**, never `new Date()`.
6. **After changing data, publish an event** (names in `src/core/events.js`) so other portals update.
7. **New services are created only in `src/app/createAppContext.js`.**

## Folder map

```
index.html                 login page
portals/                   one page per portal (role-guarded)
css/style.css
data/seed/*.json           starting data, loaded on first launch
data/lang/*.json           interface text per language
src/core/                  AppError, EventBus, DemoClock, events, network delay
src/data/                  Repository, UserRepository, storage adapters, seed loader
src/services/              business logic (AuthService, ... your services go here)
src/app/                   createAppContext (wires everything) and app (the browser copy)
src/ui/                    screen code: loginPage, portalShell, roleGuard, ... your screens
tests/                     unit tests (node --test)
```

## Design patterns

| Pattern | Family | Where | Requirement it serves | What goes wrong without it | Owner |
|---|---|---|---|---|---|
| Repository | Data access | `src/data/Repository.js` | All data rules, "UI never reads storage" | Every screen would call localStorage directly; moving to a server would mean changing every screen | Alizeh |
| Observer | Behavioural | `src/core/EventBus.js` | Cross-portal updates, budget tracker, reminders, cascade | Booking code would have to call every portal and tracker by hand | Alizeh |
| Factory | Creational | Vehicle / provider creation | Business rule: new vehicle type needs no booking code change | `if (type === 'car') ... else if ...` repeated across files | Alizeh |
| Strategy | Behavioural | Best-value sorting; cancellation rules; country SIM rules | FR-T7, FR-T8, FR-A4 | Long if-else chains per rule and per country | Alizeh / Amena / Anam |
| Chain of Responsibility | Behavioural | Booking validation: visa → dates → budget → availability | Business rule 1 | One huge validate function that is hard to reorder or extend | Amena |
| Template Method | Behavioural | Common booking flow for hotel, transport, guide | FR-T8, FR-T9, FR-T10 | The same booking steps copied three times | Amena |
| State | Behavioural | Booking lifecycle; provider approval lifecycle | Section 4 workflows | Illegal moves such as Cancelled → Confirmed slip through | Amena / Fatima |
| Adapter | Structural | Translation, speech, weather, currency | FR-T12, FR-T22 | Screens tied to one browser API; can't swap mock for real service | Anam |
| Composite | Structural | Itinerary = days made of bookings | FR-T21 | Separate code for a day and for a single item | Anam |

*(Fill in the "what goes wrong" column properly as each pattern is finished. The written test asks exactly this.)*

## Work division

| Member | Features | Portals | Patterns |
|---|---|---|---|
| Alizeh | Foundation (data layer, event bus, demo clock, auth core, role guard), transport, guides, discovery (FR-T9–T11, T19) | Transport Provider, Tour Guide | Repository, Observer, Factory, Strategy (best value) |
| Amena | Budget, hotels, booking pipeline (FR-T6–T8, T18) | Hotel Manager | Chain of Responsibility, Template Method, State (booking), Strategy (cancellation) |
| Fatima | Register screen, visa, health, text size, emergency card, date-change cascade (FR-T1–T5, T16, T17) | Admin | State (provider approval), Observer use for the cascade |
| Anam | Language, translation, voice, SIM and PTA, itinerary (FR-T12–T15, T20–T22), README upkeep | — | Adapter, Strategy (country SIM rules), Composite |

## Git workflow

1. Before starting work: **Fetch origin → Pull** in GitHub Desktop.
2. Work on your own branch (`alizeh-transport`, `amena-booking`, ...).
3. Commit small and often with clear messages, from **your own account**.
4. When a feature works: **Push**, open a **Pull Request**, ask one teammate to look, then merge.
5. Edit only your own files. Shared files (`createAppContext.js`, `events.js`, this README) — tell the group before changing them.
