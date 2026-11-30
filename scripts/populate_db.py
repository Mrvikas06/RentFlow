import json
import os

db_path = os.path.expandvars(r"%APPDATA%\RentFlow\rentflow_enterprise_db.json")

raw_data = """
JANUARY	314017005	1	Anil	108	3500	0	9147	12755	6500	6255	06-01-2026	Cash
	314025536	2	Saoshilesh Kr.	171	3700	0	0	3871	3871	0	15-01-2026	Cash
	314345683	3&4	Bhvnesh Kr.	648	7500	0	0	8148	8148	0	16-01-2026	Cash
	314056877	5	Jaydeep	27	3500	0	0	3527	3500	27	13-01-2026	Cash
	314060337	6	Devender Kr.	711	3500	0	0	4211	4211	0	06-01-2026	Cash
	314072167	7	Anurag	495	4800	0	0	5295	5295	0	16-01-2026	Cash
	314086173	8	Abishek Kr.	153	3800	0	-803	3150	0	3150	NA	NA
	314090102	9	Vishal Kr.	18	3000	0	3018	6036	3000	3036	14-01-2026	Cash
FEBRUARY	314017005	1	Anil	360	3500	0	6255	10115	5500	4615	NA	Cash
	314025536	2	Saoshilesh Kr.	288	3700	0	0	3988	3988	0	NA	Cash
	314345683	3&4	Bhvnesh Kr.	549	7500	0	0	8049	8049	0	04-02-2026	Cash
	314056877	5	Jaydeep	18	3500	0	27	3545	3545	0	NA	Cash
	314060337	6	Devender Kr.	639	3500	0	0	4139	4139	0	04-02-2026	Cash
	314072167	7	Anurag	774	4800	0	0	5574	5574	0	06-02-2026	UPI
	314086173	8	Abishek Kr.	207	3800	0	3150	7157	7000	157	06-02-2026	Cash
	314090102	9	Vishal Kr.	27	3000	0	3036	6063	3000	3063	16-02-2026	UPI
MARCH	314017005	1	Anil	414	3500	0	4615	8529	6000	2529	13-03-2026	Cash
	314025536	2	Saoshilesh Kr.	186	3700	0	0	3886	3886	0	11-03-2026	Cash
	314345683	3&4	Bhvnesh Kr.	468	7500	0	750	8718	8700	0	10-03-2026	Cash
	314056877	5	Jaydeep	0	3500	0	0	3500	3500	0	18-03-2026	Cash & UPI
	314060337	6	Devender Kr.	567	3500	0	0	4067	4067	0	06-03-2026	Cash
	314072167	7	Anurag	864	4800	0	0	5664	5664	0	05-03-2026	Cash
	314086173	8	Abishek Kr.	108	3800	0	157	4065	4000	65	03-03-2026	Cash
	314090102	9	Vishal Kr.	54	3000	0	3063	6117	3117	3000	12-03-2026	UPI
APRIL	314017005	1	Anil	459	3500	0	2529	6488	5500	988	19-04-2026	Cash
	314025536	2	Saoshilesh Kr.	495	3700	0	0	4195	4195	0	09-04-2026	Cash
	314345683	3&4	Bhvnesh Kr.	576	7500	0	0	8076	8076	0	10-04-2026	Cash
	314056877	5	Jaydeep	36	3500	0	0	3536	3536	0	17-04-2026	UPI
	314060337	6	Devender Kr.	1107	3500	0	0	4607	4607	0	07-04-2026	Cash
	314072167	7	Anurag	936	4800	0	0	5736	5736	0	06-04-2026	Cash
	314086173	8	Abishek Kr.	315	3800	0	65	4180	4180	0	02-04-2026	UPI
	314090102	9	Vishal Kr.	108	3000	0	0	3108	3108	0	14-04-2026	UPI
MAY	314017005	1	Anil	378	3500	0	988	4866	4500	166	NA	Cash
	314025536	2	Saoshilesh Kr.	702	3700	0	0	4402	4402	0	NA	Cash
	314345683	3&4	Bhvnesh Kr.	900	7500	0	0	8400	8400	0	NA	Cash
	314056877	5	Jaydeep	126	3500	0	0	3626	3626	0	NA	Cash
	314060337	6	Devender Kr.	684	3500	0	0	4184	4184	0	NA	Cash
	314072167	7	Anurag	1215	4800	0	0	6015	6015	0	NA	Cash
	314088286	8	Mukesh Chand	180	1533	0	0	1713	1713	0	NA	Cash
	314090102	9	Vishal Kr.	90	3000	0	0	3090	3090	0	NA	Cash
JUNE	314017005	1	Anil	405	3500	0	166	4071	0	4071	NA	NA
	314025536	2	Saoshilesh Kr.	0	3700	0	0	3700	3700	0	NA	UPI
	314345683	3&4	Bhvnesh Kr.	1305	7500	0	0	8805	8805	0	05-06-2026	UPI
	314056877	5	Jaydeep	297	3500	0	0	3797	3797	0	07-06-2026	Cash
	314060337	6	Devender Kr.	936	3500	0	0	4436	4436	0	04-06-2026	Cash
	314072167	7	Anurag	1530	4800	0	0	6330	6330	0	05-06-2026	Cash
	314088286	8	Mukesh Chand	369	4000	0	0	4369	4369	0	06-06-2026	UPI
	314090102	9	Vishal Kr.	126	3000	0	0	3126	3126	0	NA	UPI
JULY	314017005	1	Anil	396	3500	0	4071	7967	5000	2967	NA	Cash
	314025536	2	Saoshilesh Kr.	333	3700	0	0	4033	3000	1033	NA	Cash
	314345683	3&4	Bhvnesh Kr.	1071	7500	0	0	8571	8571	0	06-07-2026	Cash
	314056877	5	Jaydeep	423	3500	0	0	3923	4000	-80	11-07-2026	Cash
	314060337	6	Devender Kr.	1242	3500	0	0	4742	4742	0	08-07-2026	Cash
	314072167	7	Anurag	1908	4800	0	0	6708	6708	0	07-07-2026	Cash
	314088286	8	Mukesh Chand	621	4000	0	0	4621	4621	0	10-07-2026	Cash
	314090102	9	Vishal Kr.	189	3000	0	0	3189	3189	0	09-07-2026	UPI
AUGUST	314017005	1	Anil	612	3500	0	2967	7079	0	7079	NA	NA
	314025536	2	Saoshilesh Kr.	1152	3700	0	1033	5885	0	5885	NA	NA
	314345683	3&4	Bhvnesh Kr.	1512	7500	0	0	9012	0	9012	NA	NA
	314056877	5	Jaydeep	504	3500	0	-80	3924	0	3924	NA	NA
	314060337	6	Devender Kr.	1350	3500	0	0	4850	0	4850	NA	NA
	314072167	7	Anurag	2007	4800	0	0	6807	0	6807	NA	NA
	314088286	8	Mukesh Chand	549	4000	0	0	4549	0	4549	NA	NA
	314090102	9	Vishal Kr.	243	3000	0	0	3243	0	3243	NA	NA
"""

with open(db_path, "r", encoding="utf-8") as f:
    db = json.load(f)

building_id = db["buildings"][0]["id"] if db.get("buildings") else "b1"
owner_id = db["owners"][0]["id"] if db.get("owners") else "o1"

# Setup Rooms
rooms = [
    {
        "id": "room-1",
        "buildingId": building_id,
        "number": "1",
        "meterNumber": "314017005",
        "floor": 1,
        "type": "Single Room",
        "rent": 3500,
        "deposit": 7000,
        "prevReading": 1200,
        "currReading": 1268,
        "unitsConsumed": 68,
        "ratePerUnit": 9.0,
        "elecBill": 612,
        "lastReadingDate": "2026-08-01",
        "status": "occupied",
        "amenities": "Attached Bath, Sub-meter",
        "currentTenantId": "t-1",
    },
    {
        "id": "room-2",
        "buildingId": building_id,
        "number": "2",
        "meterNumber": "314025536",
        "floor": 1,
        "type": "Single Room",
        "rent": 3700,
        "deposit": 7400,
        "prevReading": 1000,
        "currReading": 1128,
        "unitsConsumed": 128,
        "ratePerUnit": 9.0,
        "elecBill": 1152,
        "lastReadingDate": "2026-08-01",
        "status": "occupied",
        "amenities": "Attached Bath, Sub-meter, Balcony",
        "currentTenantId": "t-2",
    },
    {
        "id": "room-3-4",
        "buildingId": building_id,
        "number": "3&4",
        "meterNumber": "314345683",
        "floor": 1,
        "type": "2BHK",
        "rent": 7500,
        "deposit": 15000,
        "prevReading": 1500,
        "currReading": 1668,
        "unitsConsumed": 168,
        "ratePerUnit": 9.0,
        "elecBill": 1512,
        "lastReadingDate": "2026-08-01",
        "status": "occupied",
        "amenities": "Combined Suite 3&4, Kitchenette",
        "currentTenantId": "t-3",
    },
    {
        "id": "room-5",
        "buildingId": building_id,
        "number": "5",
        "meterNumber": "314056877",
        "floor": 2,
        "type": "Single Room",
        "rent": 3500,
        "deposit": 7000,
        "prevReading": 800,
        "currReading": 856,
        "unitsConsumed": 56,
        "ratePerUnit": 9.0,
        "elecBill": 504,
        "lastReadingDate": "2026-08-01",
        "status": "occupied",
        "amenities": "AC Point, Geyser",
        "currentTenantId": "t-4",
    },
    {
        "id": "room-6",
        "buildingId": building_id,
        "number": "6",
        "meterNumber": "314060337",
        "floor": 2,
        "type": "Single Room",
        "rent": 3500,
        "deposit": 7000,
        "prevReading": 950,
        "currReading": 1100,
        "unitsConsumed": 150,
        "ratePerUnit": 9.0,
        "elecBill": 1350,
        "lastReadingDate": "2026-08-01",
        "status": "occupied",
        "amenities": "Ventilated, Sub-meter",
        "currentTenantId": "t-5",
    },
    {
        "id": "room-7",
        "buildingId": building_id,
        "number": "7",
        "meterNumber": "314072167",
        "floor": 2,
        "type": "1BHK",
        "rent": 4800,
        "deposit": 9600,
        "prevReading": 1100,
        "currReading": 1323,
        "unitsConsumed": 223,
        "ratePerUnit": 9.0,
        "elecBill": 2007,
        "lastReadingDate": "2026-08-01",
        "status": "occupied",
        "amenities": "1BHK Studio, Sub-meter",
        "currentTenantId": "t-6",
    },
    {
        "id": "room-8",
        "buildingId": building_id,
        "number": "8",
        "meterNumber": "314088286",
        "floor": 2,
        "type": "Single Room",
        "rent": 4000,
        "deposit": 8000,
        "prevReading": 700,
        "currReading": 761,
        "unitsConsumed": 61,
        "ratePerUnit": 9.0,
        "elecBill": 549,
        "lastReadingDate": "2026-08-01",
        "status": "occupied",
        "amenities": "Attached Bath, Sub-meter",
        "currentTenantId": "t-8",
    },
    {
        "id": "room-9",
        "buildingId": building_id,
        "number": "9",
        "meterNumber": "314090102",
        "floor": 2,
        "type": "Single Room",
        "rent": 3000,
        "deposit": 6000,
        "prevReading": 600,
        "currReading": 627,
        "unitsConsumed": 27,
        "ratePerUnit": 9.0,
        "elecBill": 243,
        "lastReadingDate": "2026-08-01",
        "status": "occupied",
        "amenities": "Standard Unit, Sub-meter",
        "currentTenantId": "t-9",
    },
]

# Setup Tenants
tenants = [
    {
        "id": "t-1",
        "name": "Anil",
        "phone": "+91 98101 70005",
        "email": "anil@rentflow.local",
        "aadhar": "4829 1928 3920",
        "accountNumber": "314017005",
        "roomId": "room-1",
        "buildingId": building_id,
        "joinDate": "2026-01-01",
        "emergencyName": "Family",
        "emergencyPhone": "+91 98111 22233",
        "status": "active",
        "depositPaid": 7000,
        "notes": "Unit 1 Resident, Cash ledger",
    },
    {
        "id": "t-2",
        "name": "Saoshilesh Kr.",
        "phone": "+91 98102 55036",
        "email": "saoshilesh@rentflow.local",
        "aadhar": "4928 1029 8492",
        "accountNumber": "314025536",
        "roomId": "room-2",
        "buildingId": building_id,
        "joinDate": "2026-01-01",
        "emergencyName": "Family",
        "emergencyPhone": "+91 98222 33445",
        "status": "active",
        "depositPaid": 7400,
        "notes": "Unit 2 Resident",
    },
    {
        "id": "t-3",
        "name": "Bhvnesh Kr.",
        "phone": "+91 98134 56083",
        "email": "bhvnesh@rentflow.local",
        "aadhar": "5829 3920 1928",
        "accountNumber": "314345683",
        "roomId": "room-3-4",
        "buildingId": building_id,
        "joinDate": "2026-01-01",
        "emergencyName": "Family",
        "emergencyPhone": "+91 98333 44556",
        "status": "active",
        "depositPaid": 15000,
        "notes": "Units 3&4 Combined Suite",
    },
    {
        "id": "t-4",
        "name": "Jaydeep",
        "phone": "+91 98105 68077",
        "email": "jaydeep@rentflow.local",
        "aadhar": "6829 1928 3920",
        "accountNumber": "314056877",
        "roomId": "room-5",
        "buildingId": building_id,
        "joinDate": "2026-01-01",
        "emergencyName": "Family",
        "emergencyPhone": "+91 98444 55667",
        "status": "active",
        "depositPaid": 7000,
        "notes": "Unit 5 Resident",
    },
    {
        "id": "t-5",
        "name": "Devender Kr.",
        "phone": "+91 98106 03037",
        "email": "devender@rentflow.local",
        "aadhar": "7829 1928 3920",
        "accountNumber": "314060337",
        "roomId": "room-6",
        "buildingId": building_id,
        "joinDate": "2026-01-01",
        "emergencyName": "Family",
        "emergencyPhone": "+91 98555 66778",
        "status": "active",
        "depositPaid": 7000,
        "notes": "Unit 6 Resident",
    },
    {
        "id": "t-6",
        "name": "Anurag",
        "phone": "+91 98107 21067",
        "email": "anurag@rentflow.local",
        "aadhar": "8829 1928 3920",
        "accountNumber": "314072167",
        "roomId": "room-7",
        "buildingId": building_id,
        "joinDate": "2026-01-01",
        "emergencyName": "Family",
        "emergencyPhone": "+91 98666 77889",
        "status": "active",
        "depositPaid": 9600,
        "notes": "Unit 7 Resident",
    },
    {
        "id": "t-7",
        "name": "Abishek Kr.",
        "phone": "+91 98108 61073",
        "email": "abishek@rentflow.local",
        "aadhar": "9829 1928 3920",
        "accountNumber": "314086173",
        "roomId": "room-8",
        "buildingId": building_id,
        "joinDate": "2026-01-01",
        "leaseEndDate": "2026-04-30",
        "emergencyName": "Family",
        "emergencyPhone": "+91 98777 88990",
        "status": "vacated",
        "depositPaid": 7600,
        "notes": "Unit 8 Former Tenant",
    },
    {
        "id": "t-8",
        "name": "Mukesh Chand",
        "phone": "+91 98108 82086",
        "email": "mukesh@rentflow.local",
        "aadhar": "3829 1928 3920",
        "accountNumber": "314088286",
        "roomId": "room-8",
        "buildingId": building_id,
        "joinDate": "2026-05-01",
        "emergencyName": "Family",
        "emergencyPhone": "+91 98888 99001",
        "status": "active",
        "depositPaid": 8000,
        "notes": "Unit 8 Resident from May 2026",
    },
    {
        "id": "t-9",
        "name": "Vishal Kr.",
        "phone": "+91 98109 01002",
        "email": "vishal@rentflow.local",
        "aadhar": "2829 1928 3920",
        "accountNumber": "314090102",
        "roomId": "room-9",
        "buildingId": building_id,
        "joinDate": "2026-01-01",
        "emergencyName": "Family",
        "emergencyPhone": "+91 98999 00112",
        "status": "active",
        "depositPaid": 6000,
        "notes": "Unit 9 Resident",
    },
]

month_map = {
    "JANUARY": "2026-01",
    "FEBRUARY": "2026-02",
    "MARCH": "2026-03",
    "APRIL": "2026-04",
    "MAY": "2026-05",
    "JUNE": "2026-06",
    "JULY": "2026-07",
    "AUGUST": "2026-08",
}

room_lookup = {
    "1": ("room-1", "t-1"),
    "2": ("room-2", "t-2"),
    "3&4": ("room-3-4", "t-3"),
    "5": ("room-5", "t-4"),
    "6": ("room-6", "t-5"),
    "7": ("room-7", "t-6"),
    "8": ("room-8", "t-7"),
    "9": ("room-9", "t-9"),
}

invoices = []
payments = []

current_month = None
for line in raw_data.strip().split("\n"):
    parts = [p.strip() for p in line.split("\t")]
    if parts[0] in month_map:
        current_month = parts[0]
        parts = parts[1:]
    else:
        parts = parts[1:]
    
    if len(parts) >= 12:
        acc_no, room_no, tenant_name, elec, rent, other, arrears, total, paid, bal, date, mode = parts[:12]
        m = month_map[current_month]
        r_id, t_id = room_lookup[room_no]
        if room_no == "8" and tenant_name == "Mukesh Chand":
            t_id = "t-8"
        elif room_no == "8" and tenant_name == "Abishek Kr.":
            t_id = "t-7"

        units = int(round(float(elec) / 9.0))
        paid_val = float(paid)
        bal_val = float(bal)
        tot_val = float(total)
        status = "paid" if bal_val <= 0 else ("partial" if paid_val > 0 else "pending")

        inv_id = f"inv_{m.replace('-', '_')}_{r_id}"
        inv_num = f"INV-{m.replace('-', '')}-{room_no.replace('&', '')}"

        invoices.append({
            "id": inv_id,
            "invoiceNumber": inv_num,
            "tenantId": t_id,
            "roomId": r_id,
            "buildingId": building_id,
            "accountNumber": acc_no,
            "month": m,
            "rentAmount": int(float(rent)),
            "prevReading": 1000,
            "currReading": 1000 + units,
            "unitsConsumed": units,
            "ratePerUnit": 9.0,
            "electricityAmount": int(float(elec)),
            "otherCharges": int(float(other)),
            "previousBalance": int(float(arrears)),
            "paymentDate": date,
            "paymentMode": mode,
            "totalDue": int(tot_val),
            "paidAmount": int(paid_val),
            "balanceDue": int(bal_val),
            "status": status,
            "dueDate": f"{m}-07",
            "generatedDate": f"{m}-01",
        })

        if paid_val > 0:
            if "-" in date and len(date.split("-")[0]) == 2:
                dp = date.split("-")
                pay_iso = f"{dp[2]}-{dp[1]}-{dp[0]}"
            else:
                pay_iso = f"{m}-10"

            mode_clean = "UPI" if "UPI" in mode else "Cash"
            rent_portion = min(int(float(rent)), int(paid_val))
            elec_portion = int(paid_val) - rent_portion

            payments.append({
                "id": f"pay_{m.replace('-', '_')}_{r_id}",
                "receiptNumber": f"REC-{m.replace('-', '')}-{room_no.replace('&', '')}",
                "invoiceId": inv_id,
                "tenantId": t_id,
                "tenantName": tenant_name,
                "roomId": r_id,
                "roomNumber": room_no,
                "buildingId": building_id,
                "month": m,
                "amount": int(paid_val),
                "rentPortion": rent_portion,
                "elecPortion": elec_portion,
                "mode": mode_clean,
                "date": pay_iso,
                "referenceNo": f"TXN-{acc_no[-4:]}-{m.replace('-', '')}",
                "status": "completed",
            })

db["rooms"] = rooms
db["tenants"] = tenants
db["invoices"] = invoices
db["payments"] = payments
db["lastUpdated"] = "2026-11-11T19:15:00.000Z"

with open(db_path, "w", encoding="utf-8") as f:
    json.dump(db, f, indent=2)

print(f"Updated {db_path} successfully with {len(rooms)} rooms, {len(tenants)} tenants, {len(invoices)} invoices, {len(payments)} payments.")

