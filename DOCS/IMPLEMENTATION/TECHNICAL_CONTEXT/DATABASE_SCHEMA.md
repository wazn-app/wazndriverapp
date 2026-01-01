# Technical Context: Database Schema (SQLite)

**Role:** The Local Database is the **Single Source of Truth** for the driver app. All UI reads from here. API responses write to here.

---

## 1. Tables Overview

| Table Name | Purpose | Sync Strategy |
|:---|:---|:---|
| `deliveries` | Master list of all assigned deliveries for the route. | **Downstream:** Server overrides Driver (unless Driver has completed it). |
| `sync_queue` | Outbox for offline actions (PODs, Cash, Logs). | **Upstream:** Driver pushes to Server. |
| `cash_ledger` | Local record of all cash transactions (COD, Expenses). | **Upstream:** Driver pushes to Server. |
| `route_meta` | Metadata about the current route (ID, date, totals). | **Downstream:** Server overrides Driver. |
| `settings` | Local app preferences (Language, Theme). | **Local Only.** |

---

## 2. Detailed Schema Definition

### 2.1 Table: `deliveries`
This table mirrors the driver's manifest.

```sql
CREATE TABLE deliveries (
  id TEXT PRIMARY KEY,               -- UUID
  order_id TEXT NOT NULL,            -- "ORD-1234"
  route_id TEXT NOT NULL,            -- Link to route_meta
  
  -- Customer Info
  customer_name TEXT,
  customer_phone TEXT,
  address_line1 TEXT,
  address_line2 TEXT,
  geo_lat REAL,
  geo_lng REAL,
  
  -- Package Info
  package_type TEXT,                 -- "Standard", "Fragile"
  weight REAL,
  
  -- Financials
  cod_amount REAL DEFAULT 0,         -- Expected COD
  is_prepaid BOOLEAN DEFAULT 0,
  
  -- Status Tracking
  status TEXT DEFAULT 'pending',     -- pending, in_progress, delivered, failed
  failure_reason TEXT,
  failure_note TEXT,
  
  -- Sync Status
  is_dirty BOOLEAN DEFAULT 0,        -- True if modified locally
  last_updated_at INTEGER            -- Unix Timestamp
);
```

### 2.2 Table: `sync_queue`
The robust "Outbox" pattern.

```sql
CREATE TABLE sync_queue (
  id TEXT PRIMARY KEY,
  
  -- Event Logic
  event_type TEXT NOT NULL,          -- 'POD_SUBMIT', 'CASH_COLLECT'
  payload TEXT NOT NULL,             -- JSON String: { deliveryId: "...", amount: 500 }
  
  -- Retry Logic
  status TEXT DEFAULT 'pending',     -- pending, processing, failed, permanent_fail
  retry_count INTEGER DEFAULT 0,
  next_retry_at INTEGER DEFAULT 0,   -- Unix Timestamp (Exponential Backoff)
  created_at INTEGER DEFAULT (strftime('%s', 'now'))
);
```

### 2.3 Table: `cash_ledger`
Tracks every penny.

```sql
CREATE TABLE cash_ledger (
  id TEXT PRIMARY KEY,
  delivery_id TEXT,                  -- Nullable (if manual adjustment)
  
  amount REAL NOT NULL,              -- Positive (Collection) or Negative (Expense/Return)
  currency TEXT DEFAULT 'MAD',
  
  transaction_type TEXT NOT NULL,    -- 'COD', 'CHANGE_GIVEN', 'EXPENSE'
  timestamp INTEGER DEFAULT (strftime('%s', 'now'))
);
```

---

## 3. Query Patterns

### 3.1 Fetching the Route List
```sql
SELECT * FROM deliveries 
WHERE status != 'delivered' 
ORDER BY priority ASC, geo_lat DESC;
```

### 3.2 Calculating Cash on Hand
```sql
SELECT SUM(amount) as total_cash 
FROM cash_ledger;
```

### 3.3 Getting Pending Sync Items
```sql
SELECT * FROM sync_queue 
WHERE status = 'pending' 
AND next_retry_at <= ? -- Current Timestamp
ORDER BY created_at ASC;