# SoulMart sample data

Fictional data for Analyst Quest's missions, made by [`scripts/generate_soulmart.py`](../scripts/generate_soulmart.py) with a fixed random seed, so it is the same every time. Nothing here is real.

| File | Rows | What it is |
| --- | --- | --- |
| `csv/stores.csv` | 25 | Stores across Australia, 3 in Adelaide |
| `csv/products.csv` | 40 | Products in 6 categories |
| `csv/customers.csv` | 300 | Customers and their home city |
| `csv/orders.csv` | 852 | Orders in October and November 2026 |

The same tables are in [`public/data/soulmart.sql`](../public/data/soulmart.sql), which the SQL missions load in the browser.

**The story in the data:** Adelaide's revenue falls about 18% from October to November 2026, while the rest of the country grows. Electronics falls most, and the Adelaide CBD store loses about half its revenue. That's the mystery in the boss battle, *The Disappearing Revenue*. Open the CSVs in Excel or Power BI and see if you can find it.

To rebuild: `npm run data` (runs the Python script, then refreshes the stored SQL answers).
