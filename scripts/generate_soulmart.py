"""Generate SoulMart's synthetic sample data.

Everything here is fictional. The script is deterministic (fixed random seed),
so running it again produces exactly the same data.

Outputs:
  public/data/soulmart.sql  - loaded by the SQL missions in the browser
  data/csv/*.csv            - the same tables, to open in Excel or Power BI

The story is built into the numbers on purpose: Adelaide's revenue falls by
about 18% from October to November 2026. Electronics is the category that
falls most, and the Adelaide CBD store loses about half its revenue, while
the rest of the country grows. That is the boss battle's mystery. The data
shows *where* revenue fell, not *why*: that's a question for the store.

Run:  python scripts/generate_soulmart.py
"""

import csv
import random
from datetime import date, timedelta
from pathlib import Path

SEED = 42
ROOT = Path(__file__).resolve().parent.parent
rng = random.Random(SEED)

# --- Stores: 25 across Australia, 3 in Adelaide ---------------------------
STORE_LIST = [
    ("Adelaide CBD", "Adelaide", "SA"), ("Glenelg", "Adelaide", "SA"), ("Marion", "Adelaide", "SA"),
    ("Melbourne Central", "Melbourne", "VIC"), ("Southbank", "Melbourne", "VIC"), ("Chadstone", "Melbourne", "VIC"),
    ("Docklands", "Melbourne", "VIC"), ("Geelong", "Geelong", "VIC"),
    ("Sydney CBD", "Sydney", "NSW"), ("Parramatta", "Sydney", "NSW"), ("Bondi", "Sydney", "NSW"),
    ("Chatswood", "Sydney", "NSW"), ("Newcastle", "Newcastle", "NSW"),
    ("Brisbane North", "Brisbane", "QLD"), ("Brisbane City", "Brisbane", "QLD"), ("Gold Coast", "Gold Coast", "QLD"),
    ("Cairns", "Cairns", "QLD"),
    ("Perth City", "Perth", "WA"), ("Fremantle", "Perth", "WA"), ("Joondalup", "Perth", "WA"),
    ("Hobart", "Hobart", "TAS"), ("Launceston", "Launceston", "TAS"),
    ("Canberra Centre", "Canberra", "ACT"), ("Darwin", "Darwin", "NT"), ("Townsville", "Townsville", "QLD"),
]
stores = [
    {"store_id": i + 1, "store_name": n, "city": c, "state": s}
    for i, (n, c, s) in enumerate(STORE_LIST)
]
ADELAIDE_IDS = {s["store_id"] for s in stores if s["city"] == "Adelaide"}

# --- Products: 40 in 6 categories -----------------------------------------
PRODUCT_LIST = {
    "Electronics": [("Wireless earbuds", 89.00), ("Smart watch", 249.00), ("Bluetooth speaker", 129.00),
                    ("Laptop stand", 59.00), ("Phone charger", 29.00), ("Noise-cancelling headphones", 349.00),
                    ("Tablet case", 39.00)],
    "Home": [("Desk lamp", 45.00), ("Throw blanket", 49.00), ("Scented candle", 19.00), ("Cookware set", 199.00),
             ("Bath towel set", 59.00), ("Storage baskets", 35.00), ("Coffee maker", 149.00)],
    "Grocery": [("Coffee beans 1kg", 24.95), ("Olive oil 1L", 18.50), ("Dark chocolate", 6.50),
                ("Green tea 100 bags", 12.00), ("Granola 750g", 9.95), ("Honey 500g", 14.00), ("Pasta pack", 4.50)],
    "Sports": [("Yoga mat", 29.95), ("Running shoes", 129.00), ("Dumbbell set", 89.00), ("Water bottle", 24.00),
               ("Resistance bands", 19.95), ("Cycling helmet", 79.00)],
    "Clothing": [("Rain jacket", 119.00), ("Cotton t-shirt", 25.00), ("Denim jeans", 79.00), ("Wool beanie", 22.00),
                 ("Hoodie", 59.00), ("Sneakers", 99.00)],
    "Beauty": [("Sunscreen SPF50", 16.95), ("Face moisturiser", 32.00), ("Shampoo", 12.50), ("Lip balm", 5.95),
               ("Hand cream", 9.50), ("Perfume 50ml", 89.00), ("Hair dryer", 69.00)],
}
products = []
for category, items in PRODUCT_LIST.items():
    for name, price in items:
        products.append({"product_id": len(products) + 1, "product_name": name,
                         "category": category, "unit_price": price})
assert len(products) == 40

# --- Customers: 300, linked to a home city ---------------------------------
FIRST_NAMES = ["Olivia", "Noah", "Charlotte", "Jack", "Amelia", "William", "Isla", "Oliver", "Mia", "Leo",
               "Ava", "Henry", "Grace", "Lucas", "Chloe", "Thomas", "Zoe", "James", "Ruby", "Ethan",
               "Priya", "Arjun", "Mei", "Wei", "Aisha", "Omar", "Sofia", "Mateo", "Hana", "Kai"]
# Bigger cities (more stores) have more customers. Adelaide gets a little
# extra so its stores have enough orders for the boss battle.
city_pool = [(s["city"], s["state"]) for s in stores] + [("Adelaide", "SA")] * 2
customers = []
for cid in range(1, 301):
    city, state = rng.choice(city_pool)
    joined = date(2025, 1, 1) + timedelta(days=rng.randrange(0, 640))
    customers.append({"customer_id": cid, "first_name": rng.choice(FIRST_NAMES),
                      "city": city, "state": state, "joined_date": joined.isoformat()})

# The last 20 customers never order (a few others happen not to either):
# Mission 10 (LEFT JOIN) finds them.
ordering_customers = customers[:280]

# --- Orders: October and November 2026 -------------------------------------
def stores_in(city):
    return [s for s in stores if s["city"] == city]

def make_orders(month_start, days, count, electronics_weight_adelaide):
    rows = []
    for _ in range(count):
        cust = rng.choice(ordering_customers)
        local = stores_in(cust["city"])
        store = rng.choice(local) if local and rng.random() < 0.9 else rng.choice(stores)
        weights = [1.0] * len(products)
        if store["store_id"] in ADELAIDE_IDS:
            weights = [electronics_weight_adelaide if p["category"] == "Electronics" else 1.0 for p in products]
        product = rng.choices(products, weights=weights)[0]
        qty = rng.choices([1, 2, 3], weights=[70, 22, 8])[0]
        day = month_start + timedelta(days=rng.randrange(0, days))
        rows.append({"order_date": day.isoformat(), "customer_id": cust["customer_id"],
                     "store_id": store["store_id"], "product_id": product["product_id"],
                     "quantity": qty, "total": round(qty * product["unit_price"], 2)})
    return rows

october = make_orders(date(2026, 10, 1), 31, 430, electronics_weight_adelaide=1.6)
# In November, Adelaide shoppers buy far fewer Electronics (weight 1.6 → 0.5).
november = make_orders(date(2026, 11, 1), 30, 430, electronics_weight_adelaide=0.5)

def adelaide_revenue(rows):
    return sum(r["total"] for r in rows if r["store_id"] in ADELAIDE_IDS)

# Build the story: remove Adelaide Electronics orders from November until the
# drop is about 18%. This is what the boss battle asks players to uncover.
oct_rev = adelaide_revenue(october)
target = oct_rev * 0.82
adelaide_electronics_nov = [r for r in november if r["store_id"] in ADELAIDE_IDS
                            and products[r["product_id"] - 1]["category"] == "Electronics"]
rng.shuffle(adelaide_electronics_nov)
for r in adelaide_electronics_nov:
    nov_rev = adelaide_revenue(november)
    if nov_rev - r["total"] < target * 0.995:
        continue
    november.remove(r)
    if adelaide_revenue(november) <= target * 1.005:
        break

orders = sorted(october + november, key=lambda r: r["order_date"])
for i, r in enumerate(orders):
    r["order_id"] = 10001 + i
orders = [{"order_id": r["order_id"], **{k: v for k, v in r.items() if k != "order_id"}} for r in orders]

# --- Write outputs -----------------------------------------------------------
TABLES = {
    "stores": (stores, "store_id INTEGER PRIMARY KEY, store_name TEXT NOT NULL, city TEXT NOT NULL, state TEXT NOT NULL"),
    "products": (products, "product_id INTEGER PRIMARY KEY, product_name TEXT NOT NULL, category TEXT NOT NULL, unit_price REAL NOT NULL"),
    "customers": (customers, "customer_id INTEGER PRIMARY KEY, first_name TEXT NOT NULL, city TEXT NOT NULL, state TEXT NOT NULL, joined_date TEXT NOT NULL"),
    "orders": (orders, "order_id INTEGER PRIMARY KEY, order_date TEXT NOT NULL, customer_id INTEGER NOT NULL REFERENCES customers(customer_id), "
                       "store_id INTEGER NOT NULL REFERENCES stores(store_id), product_id INTEGER NOT NULL REFERENCES products(product_id), "
                       "quantity INTEGER NOT NULL, total REAL NOT NULL"),
}

def sql_value(v):
    if isinstance(v, str):
        return "'" + v.replace("'", "''") + "'"
    return repr(v)

lines = ["-- SoulMart sample data. Synthetic: generated by scripts/generate_soulmart.py (seed 42).", ""]
for name, (rows, columns) in TABLES.items():
    lines.append(f"CREATE TABLE {name} ({columns});")
    cols = list(rows[0].keys())
    for row in rows:
        lines.append(f"INSERT INTO {name} ({', '.join(cols)}) VALUES ({', '.join(sql_value(row[c]) for c in cols)});")
    lines.append("")
(ROOT / "public/data/soulmart.sql").write_text("\n".join(lines), encoding="utf-8")

for name, (rows, _) in TABLES.items():
    with open(ROOT / f"data/csv/{name}.csv", "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)

nov_rev = adelaide_revenue(november)
print(f"stores={len(stores)} products={len(products)} customers={len(customers)} orders={len(orders)}")
print(f"Adelaide revenue: Oct ${oct_rev:,.2f}  Nov ${nov_rev:,.2f}  change {100 * (nov_rev / oct_rev - 1):.1f}%")
