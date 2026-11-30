import json
import os

raw_records = [
    # JANUARY
    ('JANUARY', '2026-01', '314017005', '1', 'Anil', 108, 3500, 0, 9147, 12755, 6500, 6255, '06-01-2026', 'Cash'),
    ('JANUARY', '2026-01', '314025536', '2', 'Saoshilesh Kr.', 171, 3700, 0, 0, 3871, 3871, 0, '15-01-2026', 'Cash'),
    ('JANUARY', '2026-01', '314345683', '3&4', 'Bhvnesh Kr.', 648, 7500, 0, 0, 8148, 8148, 0, '16-01-2026', 'Cash'),
    ('JANUARY', '2026-01', '314056877', '5', 'Jaydeep', 27, 3500, 0, 0, 3527, 3500, 27, '13-01-2026', 'Cash'),
    ('JANUARY', '2026-01', '314060337', '6', 'Devender Kr.', 711, 3500, 0, 0, 4211, 4211, 0, '06-01-2026', 'Cash'),
    ('JANUARY', '2026-01', '314072167', '7', 'Anurag', 495, 4800, 0, 0, 5295, 5295, 0, '16-01-2026', 'Cash'),
    ('JANUARY', '2026-01', '314086173', '8', 'Abishek Kr.', 153, 3800, 0, -803, 3150, 0, 3150, 'NA', 'NA'),
    ('JANUARY', '2026-01', '314090102', '9', 'Vishal Kr.', 18, 3000, 0, 3018, 6036, 3000, 3036, '14-01-2026', 'Cash'),

    # FEBRUARY
    ('FEBRUARY', '2026-02', '314017005', '1', 'Anil', 360, 3500, 0, 6255, 10115, 5500, 4615, 'NA', 'Cash'),
    ('FEBRUARY', '2026-02', '314025536', '2', 'Saoshilesh Kr.', 288, 3700, 0, 0, 3988, 3988, 0, 'NA', 'Cash'),
    ('FEBRUARY', '2026-02', '314345683', '3&4', 'Bhvnesh Kr.', 549, 7500, 0, 0, 8049, 8049, 0, '04-02-2026', 'Cash'),
    ('FEBRUARY', '2026-02', '314056877', '5', 'Jaydeep', 18, 3500, 0, 27, 3545, 3545, 0, 'NA', 'Cash'),
    ('FEBRUARY', '2026-02', '314060337', '6', 'Devender Kr.', 639, 3500, 0, 0, 4139, 4139, 0, '04-02-2026', 'Cash'),
    ('FEBRUARY', '2026-02', '314072167', '7', 'Anurag', 774, 4800, 0, 0, 5574, 5574, 0, '06-02-2026', 'UPI'),
    ('FEBRUARY', '2026-02', '314086173', '8', 'Abishek Kr.', 207, 3800, 0, 3150, 7157, 7000, 157, '06-02-2026', 'Cash'),
    ('FEBRUARY', '2026-02', '314090102', '9', 'Vishal Kr.', 27, 3000, 0, 3036, 6063, 3000, 3063, '16-02-2026', 'UPI'),

    # MARCH
    ('MARCH', '2026-03', '314017005', '1', 'Anil', 414, 3500, 0, 4615, 8529, 6000, 2529, '13-03-2026', 'Cash'),
    ('MARCH', '2026-03', '314025536', '2', 'Saoshilesh Kr.', 186, 3700, 0, 0, 3886, 3886, 0, '11-03-2026', 'Cash'),
    ('MARCH', '2026-03', '314345683', '3&4', 'Bhvnesh Kr.', 468, 7500, 0, 750, 8718, 8700, 0, '10-03-2026', 'Cash'),
    ('MARCH', '2026-03', '314056877', '5', 'Jaydeep', 0, 3500, 0, 0, 3500, 3500, 0, '18-03-2026', 'Cash & UPI'),
    ('MARCH', '2026-03', '314060337', '6', 'Devender Kr.', 567, 3500, 0, 0, 4067, 4067, 0, '06-03-2026', 'Cash'),
    ('MARCH', '2026-03', '314072167', '7', 'Anurag', 864, 4800, 0, 0, 5664, 5664, 0, '05-03-2026', 'Cash'),
    ('MARCH', '2026-03', '314086173', '8', 'Abishek Kr.', 108, 3800, 0, 157, 4065, 4000, 65, '03-03-2026', 'Cash'),
    ('MARCH', '2026-03', '314090102', '9', 'Vishal Kr.', 54, 3000, 0, 3063, 6117, 3117, 3000, '12-03-2026', 'UPI'),

    # APRIL
    ('APRIL', '2026-04', '314017005', '1', 'Anil', 459, 3500, 0, 2529, 6488, 5500, 988, '19-04-2026', 'Cash'),
    ('APRIL', '2026-04', '314025536', '2', 'Saoshilesh Kr.', 495, 3700, 0, 0, 4195, 4195, 0, '09-04-2026', 'Cash'),
    ('APRIL', '2026-04', '314345683', '3&4', 'Bhvnesh Kr.', 576, 7500, 0, 0, 8076, 8076, 0, '10-04-2026', 'Cash'),
    ('APRIL', '2026-04', '314056877', '5', 'Jaydeep', 36, 3500, 0, 0, 3536, 3536, 0, '17-04-2026', 'UPI'),
    ('APRIL', '2026-04', '314060337', '6', 'Devender Kr.', 1107, 3500, 0, 0, 4607, 4607, 0, '07-04-2026', 'Cash'),
    ('APRIL', '2026-04', '314072167', '7', 'Anurag', 936, 4800, 0, 0, 5736, 5736, 0, '06-04-2026', 'Cash'),
    ('APRIL', '2026-04', '314086173', '8', 'Abishek Kr.', 315, 3800, 0, 65, 4180, 4180, 0, '02-04-2026', 'UPI'),
    ('APRIL', '2026-04', '314090102', '9', 'Vishal Kr.', 108, 3000, 0, 0, 3108, 3108, 0, '14-04-2026', 'UPI'),

    # MAY
    ('MAY', '2026-05', '314017005', '1', 'Anil', 378, 3500, 0, 988, 4866, 4500, 166, 'NA', 'Cash'),
    ('MAY', '2026-05', '314025536', '2', 'Saoshilesh Kr.', 702, 3700, 0, 0, 4402, 4402, 0, 'NA', 'Cash'),
    ('MAY', '2026-05', '314345683', '3&4', 'Bhvnesh Kr.', 900, 7500, 0, 0, 8400, 8400, 0, 'NA', 'Cash'),
    ('MAY', '2026-05', '314056877', '5', 'Jaydeep', 126, 3500, 0, 0, 3626, 3626, 0, 'NA', 'Cash'),
    ('MAY', '2026-05', '314060337', '6', 'Devender Kr.', 684, 3500, 0, 0, 4184, 4184, 0, 'NA', 'Cash'),
    ('MAY', '2026-05', '314072167', '7', 'Anurag', 1215, 4800, 0, 0, 6015, 6015, 0, 'NA', 'Cash'),
    ('MAY', '2026-05', '314088286', '8', 'Mukesh Chand', 180, 1533, 0, 0, 1713, 1713, 0, 'NA', 'Cash'),
    ('MAY', '2026-05', '314090102', '9', 'Vishal Kr.', 90, 3000, 0, 0, 3090, 3090, 0, 'NA', 'Cash'),

    # JUNE
    ('JUNE', '2026-06', '314017005', '1', 'Anil', 405, 3500, 0, 166, 4071, 0, 4071, 'NA', 'NA'),
    ('JUNE', '2026-06', '314025536', '2', 'Saoshilesh Kr.', 0, 3700, 0, 0, 3700, 3700, 0, 'NA', 'UPI'),
    ('JUNE', '2026-06', '314345683', '3&4', 'Bhvnesh Kr.', 1305, 7500, 0, 0, 8805, 8805, 0, '05-06-2026', 'UPI'),
    ('JUNE', '2026-06', '314056877', '5', 'Jaydeep', 297, 3500, 0, 0, 3797, 3797, 0, '07-06-2026', 'Cash'),
    ('JUNE', '2026-06', '314060337', '6', 'Devender Kr.', 936, 3500, 0, 0, 4436, 4436, 0, '04-06-2026', 'Cash'),
    ('JUNE', '2026-06', '314072167', '7', 'Anurag', 1530, 4800, 0, 0, 6330, 6330, 0, '05-06-2026', 'Cash'),
    ('JUNE', '2026-06', '314088286', '8', 'Mukesh Chand', 369, 4000, 0, 0, 4369, 4369, 0, '06-06-2026', 'UPI'),
    ('JUNE', '2026-06', '314090102', '9', 'Vishal Kr.', 126, 3000, 0, 0, 3126, 3126, 0, 'NA', 'UPI'),

    # JULY
    ('JULY', '2026-07', '314017005', '1', 'Anil', 396, 3500, 0, 4071, 7967, 5000, 2967, 'NA', 'Cash'),
    ('JULY', '2026-07', '314025536', '2', 'Saoshilesh Kr.', 333, 3700, 0, 0, 4033, 3000, 1033, 'NA', 'Cash'),
    ('JULY', '2026-07', '314345683', '3&4', 'Bhvnesh Kr.', 1071, 7500, 0, 0, 8571, 8571, 0, '06-07-2026', 'Cash'),
    ('JULY', '2026-07', '314056877', '5', 'Jaydeep', 423, 3500, 0, 0, 3923, 4000, -80, '11-07-2026', 'Cash'),
    ('JULY', '2026-07', '314060337', '6', 'Devender Kr.', 1242, 3500, 0, 0, 4742, 4742, 0, '08-07-2026', 'Cash'),
    ('JULY', '2026-07', '314072167', '7', 'Anurag', 1908, 4800, 0, 0, 6708, 6708, 0, '07-07-2026', 'Cash'),
    ('JULY', '2026-07', '314088286', '8', 'Mukesh Chand', 621, 4000, 0, 0, 4621, 4621, 0, '10-07-2026', 'Cash'),
    ('JULY', '2026-07', '314090102', '9', 'Vishal Kr.', 189, 3000, 0, 0, 3189, 3189, 0, '09-07-2026', 'UPI'),

    # AUGUST
    ('AUGUST', '2026-08', '314017005', '1', 'Anil', 612, 3500, 0, 2967, 7079, 0, 7079, 'NA', 'NA'),
    ('AUGUST', '2026-08', '314025536', '2', 'Saoshilesh Kr.', 1152, 3700, 0, 1033, 5885, 0, 5885, 'NA', 'NA'),
    ('AUGUST', '2026-08', '314345683', '3&4', 'Bhvnesh Kr.', 1512, 7500, 0, 0, 9012, 0, 9012, 'NA', 'NA'),
    ('AUGUST', '2026-08', '314056877', '5', 'Jaydeep', 504, 3500, 0, -80, 3924, 0, 3924, 'NA', 'NA'),
    ('AUGUST', '2026-08', '314060337', '6', 'Devender Kr.', 1350, 3500, 0, 0, 4850, 0, 4850, 'NA', 'NA'),
    ('AUGUST', '2026-08', '314072167', '7', 'Anurag', 2007, 4800, 0, 0, 6807, 0, 6807, 'NA', 'NA'),
    ('AUGUST', '2026-08', '314088286', '8', 'Mukesh Chand', 549, 4000, 0, 0, 4549, 0, 4549, 'NA', 'NA'),
    ('AUGUST', '2026-08', '314090102', '9', 'Vishal Kr.', 243, 3000, 0, 0, 3243, 0, 3243, 'NA', 'NA'),
]

# Base meter start values
base_meters = {
    '1': 1000,
    '2': 1200,
    '3&4': 2500,
    '5': 800,
    '6': 1500,
    '7': 1800,
    '8': 1100,
    '9': 900
}

current_meters = dict(base_meters)

room_id_map = {
    '1': 'r1',
    '2': 'r2',
    '3&4': 'r3_4',
    '5': 'r5',
    '6': 'r6',
    '7': 'r7',
    '8': 'r8',
    '9': 'r9',
}

tenant_id_map = {
    '314017005': 't1',
    '314025536': 't2',
    '314345683': 't3',
    '314056877': 't5',
    '314060337': 't6',
    '314072167': 't7',
    '314086173': 't8_old',
    '314088286': 't8_new',
    '314090102': 't9',
}

phones = {
    't1': '+91 98101 23456',
    't2': '+91 98102 34567',
    't3': '+91 98103 45678',
    't5': '+91 98105 67890',
    't6': '+91 98106 78901',
    't7': '+91 98107 89012',
    't8_old': '+91 98108 90123',
    't8_new': '+91 98108 99999',
    't9': '+91 98109 01234',
}

aadhars = {
    't1': '4512 8923 1045',
    't2': '6723 9012 3489',
    't3': '8901 2345 6712',
    't5': '1234 5678 9012',
    't6': '2345 6789 0123',
    't7': '3456 7890 1234',
    't8_old': '4567 8901 2345',
    't8_new': '5678 9012 3456',
    't9': '6789 0123 4567',
}

invoices = []
payments = []
meter_history = {} # room_num -> list of {month, prev, curr, units, elecBill}

for rec in raw_records:
    month_name, month_code, acc_no, room_num, name, elec_bill, rent, fine, last_due, total, paid, left, date_str, mode = rec
    room_id = room_id_map[room_num]
    tenant_id = tenant_id_map[acc_no]
    
    units = round(elec_bill / 9) if elec_bill > 0 else 0
    prev_reading = current_meters[room_num]
    curr_reading = prev_reading + units
    current_meters[room_num] = curr_reading
    
    if room_num not in meter_history:
        meter_history[room_num] = []
    meter_history[room_num].append({
        'month': month_code,
        'prev': prev_reading,
        'curr': curr_reading,
        'units': units,
        'elecBill': elec_bill
    })

    status = 'paid' if left <= 0 and paid > 0 else ('partial' if paid > 0 else 'pending')
    if month_code == '2026-08':
        status = 'pending'

    inv_id = f"inv_{month_code.replace('-', '_')}_{room_id}"
    inv = {
        'id': inv_id,
        'invoiceNumber': f"INV-{month_code.replace('-', '')}-{room_num}",
        'tenantId': tenant_id,
        'roomId': room_id,
        'buildingId': 'b1',
        'accountNumber': acc_no,
        'month': month_code,
        'rentAmount': rent,
        'prevReading': prev_reading,
        'currReading': curr_reading,
        'unitsConsumed': units,
        'ratePerUnit': 9.0,
        'electricityAmount': elec_bill,
        'otherCharges': fine,
        'previousBalance': last_due,
        'paymentDate': date_str,
        'paymentMode': mode,
        'totalDue': total,
        'paidAmount': paid,
        'balanceDue': left,
        'status': status,
        'dueDate': f"{month_code}-07",
        'generatedDate': f"{month_code}-01",
    }
    invoices.append(inv)
    
    if paid > 0:
        pay_date = '2026-01-05'
        if date_str != 'NA' and '-' in date_str:
            d_parts = date_str.split('-')
            if len(d_parts) == 3:
                pay_date = f"{d_parts[2]}-{d_parts[1]}-{d_parts[0]}"
        elif month_code:
            pay_date = f"{month_code}-05"

        payments.append({
            'id': f"pay_{inv_id}",
            'receiptNumber': f"RCP-{month_code.replace('-', '')}-{room_num}",
            'invoiceId': inv_id,
            'tenantId': tenant_id,
            'tenantName': name,
            'roomId': room_id,
            'roomNumber': room_num,
            'buildingId': 'b1',
            'month': month_code,
            'amount': paid,
            'rentPortion': min(paid, rent),
            'elecPortion': max(0, paid - rent),
            'mode': 'UPI' if 'UPI' in mode else 'Cash',
            'date': pay_date,
            'status': 'completed',
            'notes': f"Rent payment for {month_name} ({mode})",
            'recordedBy': 'Vikas',
            'createdAt': pay_date
        })

# Rooms as of latest month (August 2026)
rooms = [
    {
        'id': 'r1',
        'buildingId': 'b1',
        'number': '1',
        'meterNumber': '314017005',
        'floor': 1,
        'type': 'Single Room',
        'rent': 3500,
        'deposit': 7000,
        'prevReading': meter_history['1'][-1]['prev'],
        'currReading': meter_history['1'][-1]['curr'],
        'unitsConsumed': meter_history['1'][-1]['units'],
        'ratePerUnit': 9.0,
        'elecBill': meter_history['1'][-1]['elecBill'],
        'lastReadingDate': '2026-08-01',
        'status': 'occupied',
        'amenities': 'Attached Bath, Sub-meter',
        'currentTenantId': 't1',
    },
    {
        'id': 'r2',
        'buildingId': 'b1',
        'number': '2',
        'meterNumber': '314025536',
        'floor': 1,
        'type': 'Single Room',
        'rent': 3700,
        'deposit': 7400,
        'prevReading': meter_history['2'][-1]['prev'],
        'currReading': meter_history['2'][-1]['curr'],
        'unitsConsumed': meter_history['2'][-1]['units'],
        'ratePerUnit': 9.0,
        'elecBill': meter_history['2'][-1]['elecBill'],
        'lastReadingDate': '2026-08-01',
        'status': 'occupied',
        'amenities': 'Attached Bath, Sub-meter, Balcony',
        'currentTenantId': 't2',
    },
    {
        'id': 'r3_4',
        'buildingId': 'b1',
        'number': '3&4',
        'meterNumber': '314345683',
        'floor': 1,
        'type': '2BHK',
        'rent': 7500,
        'deposit': 15000,
        'prevReading': meter_history['3&4'][-1]['prev'],
        'currReading': meter_history['3&4'][-1]['curr'],
        'unitsConsumed': meter_history['3&4'][-1]['units'],
        'ratePerUnit': 9.0,
        'elecBill': meter_history['3&4'][-1]['elecBill'],
        'lastReadingDate': '2026-08-01',
        'status': 'occupied',
        'amenities': 'Combined Double Unit, Attached Kitchen',
        'currentTenantId': 't3',
    },
    {
        'id': 'r5',
        'buildingId': 'b1',
        'number': '5',
        'meterNumber': '314056877',
        'floor': 2,
        'type': 'Single Room',
        'rent': 3500,
        'deposit': 7000,
        'prevReading': meter_history['5'][-1]['prev'],
        'currReading': meter_history['5'][-1]['curr'],
        'unitsConsumed': meter_history['5'][-1]['units'],
        'ratePerUnit': 9.0,
        'elecBill': meter_history['5'][-1]['elecBill'],
        'lastReadingDate': '2026-08-01',
        'status': 'occupied',
        'amenities': 'Attached Bath, Ventilated',
        'currentTenantId': 't5',
    },
    {
        'id': 'r6',
        'buildingId': 'b1',
        'number': '6',
        'meterNumber': '314060337',
        'floor': 2,
        'type': 'Single Room',
        'rent': 3500,
        'deposit': 7000,
        'prevReading': meter_history['6'][-1]['prev'],
        'currReading': meter_history['6'][-1]['curr'],
        'unitsConsumed': meter_history['6'][-1]['units'],
        'ratePerUnit': 9.0,
        'elecBill': meter_history['6'][-1]['elecBill'],
        'lastReadingDate': '2026-08-01',
        'status': 'occupied',
        'amenities': 'Corner Room, Sub-meter',
        'currentTenantId': 't6',
    },
    {
        'id': 'r7',
        'buildingId': 'b1',
        'number': '7',
        'meterNumber': '314072167',
        'floor': 2,
        'type': '1BHK',
        'rent': 4800,
        'deposit': 9600,
        'prevReading': meter_history['7'][-1]['prev'],
        'currReading': meter_history['7'][-1]['curr'],
        'unitsConsumed': meter_history['7'][-1]['units'],
        'ratePerUnit': 9.0,
        'elecBill': meter_history['7'][-1]['elecBill'],
        'lastReadingDate': '2026-08-01',
        'status': 'occupied',
        'amenities': '1BHK Unit with Balcony & AC Wiring',
        'currentTenantId': 't7',
    },
    {
        'id': 'r8',
        'buildingId': 'b1',
        'number': '8',
        'meterNumber': '314088286',
        'floor': 2,
        'type': 'Single Room',
        'rent': 4000,
        'deposit': 8000,
        'prevReading': meter_history['8'][-1]['prev'],
        'currReading': meter_history['8'][-1]['curr'],
        'unitsConsumed': meter_history['8'][-1]['units'],
        'ratePerUnit': 9.0,
        'elecBill': meter_history['8'][-1]['elecBill'],
        'lastReadingDate': '2026-08-01',
        'status': 'occupied',
        'amenities': 'Attached Bath, Sub-meter',
        'currentTenantId': 't8_new',
    },
    {
        'id': 'r9',
        'buildingId': 'b1',
        'number': '9',
        'meterNumber': '314090102',
        'floor': 2,
        'type': 'Single Room',
        'rent': 3000,
        'deposit': 6000,
        'prevReading': meter_history['9'][-1]['prev'],
        'currReading': meter_history['9'][-1]['curr'],
        'unitsConsumed': meter_history['9'][-1]['units'],
        'ratePerUnit': 9.0,
        'elecBill': meter_history['9'][-1]['elecBill'],
        'lastReadingDate': '2026-08-01',
        'status': 'occupied',
        'amenities': 'Compact Single Room, Attached Bath',
        'currentTenantId': 't9',
    },
]

# Tenants
tenants = [
    {
        'id': 't1',
        'name': 'Anil',
        'accountNumber': '314017005',
        'phone': phones['t1'],
        'email': 'anil@rentflow.local',
        'aadhar': aadhars['t1'],
        'roomId': 'r1',
        'buildingId': 'b1',
        'joinDate': '2026-01-01',
        'status': 'active',
        'depositPaid': 7000,
        'emergencyName': 'Suresh (Brother)',
        'emergencyPhone': '+91 98111 22334',
        'documents': [
            {'id': 'doc_t1_1', 'name': 'Aadhaar Card - Anil.pdf', 'type': 'Aadhaar', 'uploadDate': '2026-01-01', 'fileSize': '1.2 MB', 'status': 'verified'},
            {'id': 'doc_t1_2', 'name': 'Rent Agreement - Unit 1.pdf', 'type': 'Rent Agreement', 'uploadDate': '2026-01-01', 'fileSize': '2.4 MB', 'status': 'verified'}
        ],
        'notes': 'Official Tenant for Room 1 (Meter #314017005)'
    },
    {
        'id': 't2',
        'name': 'Saoshilesh Kr.',
        'accountNumber': '314025536',
        'phone': phones['t2'],
        'email': 'saoshilesh@rentflow.local',
        'aadhar': aadhars['t2'],
        'roomId': 'r2',
        'buildingId': 'b1',
        'joinDate': '2026-01-01',
        'status': 'active',
        'depositPaid': 7400,
        'emergencyName': 'Rajesh Kumar',
        'emergencyPhone': '+91 98111 22335',
        'documents': [
            {'id': 'doc_t2_1', 'name': 'Aadhaar Card - Saoshilesh.pdf', 'type': 'Aadhaar', 'uploadDate': '2026-01-01', 'fileSize': '1.1 MB', 'status': 'verified'}
        ],
        'notes': 'Official Tenant for Room 2 (Meter #314025536)'
    },
    {
        'id': 't3',
        'name': 'Bhvnesh Kr.',
        'accountNumber': '314345683',
        'phone': phones['t3'],
        'email': 'bhvnesh@rentflow.local',
        'aadhar': aadhars['t3'],
        'roomId': 'r3_4',
        'buildingId': 'b1',
        'joinDate': '2026-01-01',
        'status': 'active',
        'depositPaid': 15000,
        'emergencyName': 'Mukesh Kumar',
        'emergencyPhone': '+91 98111 22336',
        'documents': [
            {'id': 'doc_t3_1', 'name': 'Rent Agreement - Units 3&4.pdf', 'type': 'Rent Agreement', 'uploadDate': '2026-01-01', 'fileSize': '3.1 MB', 'status': 'verified'}
        ],
        'notes': 'Official Tenant for Combined Rooms 3&4 (Meter #314345683)'
    },
    {
        'id': 't5',
        'name': 'Jaydeep',
        'accountNumber': '314056877',
        'phone': phones['t5'],
        'email': 'jaydeep@rentflow.local',
        'aadhar': aadhars['t5'],
        'roomId': 'r5',
        'buildingId': 'b1',
        'joinDate': '2026-01-01',
        'status': 'active',
        'depositPaid': 7000,
        'emergencyName': 'Praveen',
        'emergencyPhone': '+91 98111 22337',
        'documents': [
            {'id': 'doc_t5_1', 'name': 'Aadhaar Card - Jaydeep.pdf', 'type': 'Aadhaar', 'uploadDate': '2026-01-01', 'fileSize': '1.4 MB', 'status': 'verified'}
        ],
        'notes': 'Official Tenant for Room 5 (Meter #314056877)'
    },
    {
        'id': 't6',
        'name': 'Devender Kr.',
        'accountNumber': '314060337',
        'phone': phones['t6'],
        'email': 'devender@rentflow.local',
        'aadhar': aadhars['t6'],
        'roomId': 'r6',
        'buildingId': 'b1',
        'joinDate': '2026-01-01',
        'status': 'active',
        'depositPaid': 7000,
        'emergencyName': 'Sunil Kumar',
        'emergencyPhone': '+91 98111 22338',
        'documents': [
            {'id': 'doc_t6_1', 'name': 'Aadhaar Card - Devender.pdf', 'type': 'Aadhaar', 'uploadDate': '2026-01-01', 'fileSize': '1.0 MB', 'status': 'verified'}
        ],
        'notes': 'Official Tenant for Room 6 (Meter #314060337)'
    },
    {
        'id': 't7',
        'name': 'Anurag',
        'accountNumber': '314072167',
        'phone': phones['t7'],
        'email': 'anurag@rentflow.local',
        'aadhar': aadhars['t7'],
        'roomId': 'r7',
        'buildingId': 'b1',
        'joinDate': '2026-01-01',
        'status': 'active',
        'depositPaid': 9600,
        'emergencyName': 'Pankaj',
        'emergencyPhone': '+91 98111 22339',
        'documents': [
            {'id': 'doc_t7_1', 'name': 'Aadhaar Card - Anurag.pdf', 'type': 'Aadhaar', 'uploadDate': '2026-01-01', 'fileSize': '1.3 MB', 'status': 'verified'},
            {'id': 'doc_t7_2', 'name': 'Rent Agreement - Unit 7.pdf', 'type': 'Rent Agreement', 'uploadDate': '2026-01-01', 'fileSize': '2.1 MB', 'status': 'verified'}
        ],
        'notes': 'Official Tenant for Room 7 (Meter #314072167)'
    },
    {
        'id': 't8_old',
        'name': 'Abishek Kr.',
        'accountNumber': '314086173',
        'phone': phones['t8_old'],
        'email': 'abishek@rentflow.local',
        'aadhar': aadhars['t8_old'],
        'roomId': 'r8',
        'buildingId': 'b1',
        'joinDate': '2026-01-01',
        'vacateDate': '2026-04-30',
        'status': 'vacated',
        'depositPaid': 7600,
        'emergencyName': 'Deepak',
        'emergencyPhone': '+91 98111 22340',
        'documents': [],
        'notes': 'Former Tenant for Room 8 (Jan-Apr 2026, Meter #314086173)'
    },
    {
        'id': 't8_new',
        'name': 'Mukesh Chand',
        'accountNumber': '314088286',
        'phone': phones['t8_new'],
        'email': 'mukesh@rentflow.local',
        'aadhar': aadhars['t8_new'],
        'roomId': 'r8',
        'buildingId': 'b1',
        'joinDate': '2026-05-01',
        'status': 'active',
        'depositPaid': 8000,
        'emergencyName': 'Ramesh Chand',
        'emergencyPhone': '+91 98111 22341',
        'documents': [
            {'id': 'doc_t8_1', 'name': 'Aadhaar Card - Mukesh Chand.pdf', 'type': 'Aadhaar', 'uploadDate': '2026-05-01', 'fileSize': '1.5 MB', 'status': 'verified'}
        ],
        'notes': 'Official Tenant for Room 8 from May 2026 (Meter #314088286)'
    },
    {
        'id': 't9',
        'name': 'Vishal Kr.',
        'accountNumber': '314090102',
        'phone': phones['t9'],
        'email': 'vishal@rentflow.local',
        'aadhar': aadhars['t9'],
        'roomId': 'r9',
        'buildingId': 'b1',
        'joinDate': '2026-01-01',
        'status': 'active',
        'depositPaid': 6000,
        'emergencyName': 'Amit Kumar',
        'emergencyPhone': '+91 98111 22342',
        'documents': [
            {'id': 'doc_t9_1', 'name': 'Aadhaar Card - Vishal.pdf', 'type': 'Aadhaar', 'uploadDate': '2026-01-01', 'fileSize': '1.2 MB', 'status': 'verified'}
        ],
        'notes': 'Official Tenant for Room 9 (Meter #314090102)'
    },
]

owners = [
    {
        'id': 'o1',
        'name': 'Vikas',
        'phone': '+91 98765 43210',
        'email': 'vikas@rentflow.local',
        'pan': 'ABCDE1234F',
        'address': 'Vikas Property Management HQ',
        'bankAccount': '919876543210',
        'ifscCode': 'HDFC0001234',
        'totalBuildingsCount': 1,
        'createdAt': '2026-01-01',
    }
]

buildings = [
    {
        'id': 'b1',
        'name': 'Vikas Property Complex',
        'address': 'Commercial Residential Complex, Sector 14',
        'ownerId': 'o1',
        'floors': 2,
        'totalRooms': 8,
        'defaultRatePerUnit': 9.0,
        'description': 'Commercial & Residential Lease Units with Sub-metered Power',
        'createdAt': '2026-01-01',
    }
]

# Write to AppData DB
db_path = os.path.expandvars(r'%APPDATA%\RentFlow\rentflow_enterprise_db.json')
os.makedirs(os.path.dirname(db_path), exist_ok=True)

# Preserve existing userSettings if available
user_settings = {
    'adminName': 'Vikas',
    'adminEmail': 'vikas@rentflow.local',
    'adminPhone': '+91 98765 43210',
    'orgName': 'Vikas Property Management',
    'currency': 'INR (₹)',
    'billingCycleDay': 1,
    'dueGraceDays': 7
}
if os.path.exists(db_path):
    try:
        with open(db_path, 'r', encoding='utf-8') as f:
            old_db = json.load(f)
            if old_db.get('userSettings'):
                user_settings = old_db['userSettings']
    except Exception as e:
        pass

db_data = {
    'owners': owners,
    'buildings': buildings,
    'rooms': rooms,
    'tenants': tenants,
    'invoices': invoices,
    'payments': payments,
    'userSettings': user_settings,
    'lastUpdated': '2026-08-31T23:59:59.000Z'
}

with open(db_path, 'w', encoding='utf-8') as f:
    json.dump(db_data, f, indent=2)

print('Successfully written authentic 2026 ledger to:', db_path)
print(f'Rooms: {len(rooms)}, Tenants: {len(tenants)}, Invoices: {len(invoices)}, Payments: {len(payments)}')
