import json
import os

db_path = os.path.expandvars(r'%APPDATA%\RentFlow\rentflow_enterprise_db.json')
with open(db_path, 'r', encoding='utf-8') as f:
    d = json.load(f)

print("DB Verification:")
print("Rooms count:", len(d['rooms']))
for r in d['rooms']:
    print(f"  Room {r['number']}: Meter {r.get('meterNumber')}, Rent {r['rent']}, Prev {r['prevReading']}, Curr {r['currReading']}, Units {r['unitsConsumed']}, ElecBill {r['elecBill']}")

print("Tenants count:", len(d['tenants']))
for t in d['tenants']:
    print(f"  Tenant {t['name']} (ID: {t.get('accountNumber')}) -> Room {t['roomId']}, Status: {t['status']}")

print("Invoices count:", len(d['invoices']))
months = sorted(list(set(i['month'] for i in d['invoices'])))
print("Invoices months:", months)
for m in months:
    invs = [i for i in d['invoices'] if i['month'] == m]
    elec = sum(i['electricityAmount'] for i in invs)
    rent = sum(i['rentAmount'] for i in invs)
    due = sum(i['previousBalance'] for i in invs)
    tot = sum(i['totalDue'] for i in invs)
    paid = sum(i['paidAmount'] for i in invs)
    left = sum(i['balanceDue'] for i in invs)
    units = sum(i['unitsConsumed'] for i in invs)
    print(f"  {m}: Units {units}, Elec ₹{elec}, Rent ₹{rent}, LastDue ₹{due}, Total ₹{tot}, Paid ₹{paid}, Left ₹{left}")

