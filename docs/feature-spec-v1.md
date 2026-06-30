# Feature Specification — AutoCare Core Features v1

> BA reference: RockAuto, AutoZone, O'Reilly, Advance Auto Parts (fitment); PartsTech, TecDoc (catalog); Kwik Fit, Halfords Autocentre (booking).

## Feature 1 — Vehicle Compatibility Lookup

### React user flow (cascading selector)
```
Entry A: /vehicle-lookup                 → browse by vehicle
Entry B: /vehicle-lookup?productId=X      → "Does this fit MY car?" (from product page)

Step 1  Brand   → GET /vehicles/brands
Step 2  Model   → GET /vehicles/models?brand=
Step 3  Year    → GET /vehicles/years?brand=&model=   (optional) → vehicleId
Step 4a List compatible parts → GET /vehicles/{id}/parts
Step 4b Fit verdict ✅/❌      → GET /vehicles/{id}/compatibility/{productId}
```
UX adds: save vehicle to `localStorage` ("My Garage") → fitment badge auto-shows on product pages.

### API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/vehicles/brands` | distinct brands (cache) |
| GET | `/vehicles/models?brand=` | models of a brand |
| GET | `/vehicles/{id}/parts` | compatible parts (paginated) |
| GET | `/vehicles/{id}/compatibility/{productId}` | single fit check ✅/❌ |
| GET | `/products/{id}/vehicles` | reverse lookup |

### Many-to-Many performance rules
1. **Composite PK** `(VehicleId, ProductId)` on the junction (drop surrogate `Id`); PK doubles as the forward index.
2. Reverse index: `IX_VehicleParts_Product (ProductId) INCLUDE (VehicleId, Note)`.
3. **Project to DTO** with `.Select()` — never `.Include()` full graphs.
4. **`.AsNoTracking()`** on all lookup reads.
5. **Paginate** the parts grid (`Skip/Take`).
6. **Denormalize `PartCount`** onto `Vehicle` (update on admin edit) to avoid `COUNT()` per row.
7. Single fit check = `.AnyAsync(...)` → one index seek.

```csharp
var parts = await _db.VehicleParts
    .Where(vp => vp.VehicleId == id)
    .Select(vp => new CompatiblePartDto {
        ProductId = vp.ProductId, Name = vp.Product.Name, Price = vp.Product.Price,
        ImageUrl = vp.Product.ImageUrl, Category = vp.Product.CategoryProduct.Name,
        Stock = vp.Product.StockQuantity, Note = vp.Note })
    .AsNoTracking().Skip(skip).Take(pageSize).ToListAsync();
```

---

## Feature 2 — Garage Appointment System

### Market trends
Visual **time-slot grid** (not free `datetime-local`), **capacity per slot** (= number of bays), **status lifecycle + reminders**, no-show protection.

### Overbooking — atomic conditional insert (recommended)
Race condition: two requests both read `count < capacity` then both insert. Fix at DB level:
```sql
INSERT INTO Appointments (CustomerId, SlotId, FullName, Phone, ..., Status)
SELECT @CustomerId, @SlotId, @FullName, @Phone, ..., 0 /*Pending*/
WHERE (SELECT COUNT(*) FROM Appointments WITH (UPDLOCK, HOLDLOCK)
       WHERE SlotId = @SlotId AND Status NOT IN (4 /*Cancelled*/, 5 /*NoShow*/)) < @Capacity;
-- @@ROWCOUNT = 0 → slot full → return 409
```
`UPDLOCK, HOLDLOCK` serializes concurrent inserts on the slot key. Run via `ExecuteSqlInterpolatedAsync`, check rows affected.
Alternatives: (B) slot counter + `RowVersion` optimistic concurrency; (C) unique constraint when capacity = 1.

### Status enum
```csharp
public enum AppointmentStatus { Pending, Confirmed, InProgress, Completed, Cancelled, NoShow }
```
| Status | Meaning |
|---|---|
| Pending | submitted, awaiting confirmation |
| Confirmed | garage confirmed |
| InProgress | car checked in |
| Completed | service done |
| Cancelled | cancelled (frees the slot) |
| NoShow | customer didn't arrive (frees the slot) |

Cancelled/NoShow must be excluded from the capacity count.

### Schema additions
```sql
CREATE TABLE TimeSlots (
    Id INT PRIMARY KEY IDENTITY,
    SlotDate DATE NOT NULL, StartTime TIME NOT NULL, Capacity INT NOT NULL DEFAULT 3);
ALTER TABLE Appointments ADD SlotId INT NULL REFERENCES TimeSlots(Id);
ALTER TABLE Appointments ADD Status INT NOT NULL DEFAULT 0;
CREATE INDEX IX_Appointments_Slot ON Appointments (SlotId, Status);
```

### Booking endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/appointments/slots?date=` | available slots + remaining capacity |
| POST | `/appointments` | atomic insert, 409 if full |
| PUT | `/appointments/{id}/status` | admin lifecycle update |
| GET | `/appointments/my` | customer's appointments |

Frontend: replace Step-3 `datetime-local` with a slot grid from `/appointments/slots?date=`; grey out `remaining <= 0`.

---

## Implementation priority
1. Appointment Status enum + atomic booking (highest value, lowest effort)
2. Slot grid UI
3. Compatibility composite-PK + DTO projection
4. "My Garage" localStorage + product-page fitment badge
