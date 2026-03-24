export const patients = [
  {id:'P001',name:'Sarah Johnson',age:34,gender:'F',phone:'555-2341',email:'sarah@email.com',blood:'A+',address:'123 Oak St',lastVisit:'2025-03-10',status:'Active',conditions:'Hypertension',doctor:'Dr. Chen'},
  {id:'P002',name:'Michael Torres',age:58,gender:'M',phone:'555-8821',email:'mtorres@email.com',blood:'O-',address:'456 Elm Ave',lastVisit:'2025-03-08',status:'Active',conditions:'Diabetes T2',doctor:'Dr. Patel'},
  {id:'P003',name:'Emma Wilson',age:24,gender:'F',phone:'555-3312',email:'emma@email.com',blood:'B+',address:'789 Pine Rd',lastVisit:'2025-02-28',status:'Active',conditions:'None',doctor:'Dr. Rodriguez'},
  {id:'P004',name:'James Brown',age:67,gender:'M',phone:'555-9901',email:'jbrown@email.com',blood:'AB+',address:'321 Maple Ct',lastVisit:'2025-03-12',status:'Inactive',conditions:'Cardiac',doctor:'Dr. Kim'},
  {id:'P005',name:'Linda Martinez',age:45,gender:'F',phone:'555-4567',email:'linda@email.com',blood:'A-',address:'654 Cedar Ln',lastVisit:'2025-03-05',status:'Active',conditions:'Asthma',doctor:'Dr. Chen'},
  {id:'P006',name:'Robert Davis',age:52,gender:'M',phone:'555-7788',email:'rdavis@email.com',blood:'O+',address:'987 Birch Dr',lastVisit:'2025-03-11',status:'Active',conditions:'Arthritis',doctor:'Dr. Patel'},
  {id:'P007',name:'Jennifer Lee',age:38,gender:'F',phone:'555-3344',email:'jlee@email.com',blood:'B-',address:'147 Willow Way',lastVisit:'2025-03-09',status:'Active',conditions:'Migraine',doctor:'Dr. Rodriguez'},
  {id:'P008',name:'William Clark',age:72,gender:'M',phone:'555-5566',email:'wclark@email.com',blood:'A+',address:'258 Spruce St',lastVisit:'2025-02-20',status:'Inactive',conditions:'COPD',doctor:'Dr. Kim'},
];

export const doctors = [
  {id:'D001',name:'Dr. Helen Chen',spec:'Cardiology',phone:'555-1001',email:'hchen@hospital.com',avail:'Mon–Fri',patients:24,rating:4.9,exp:'12 yrs',status:'Active',emoji:'👩‍⚕️'},
  {id:'D002',name:'Dr. Raj Patel',spec:'Endocrinology',phone:'555-1002',email:'rpatel@hospital.com',avail:'Mon–Wed–Fri',patients:18,rating:4.8,exp:'8 yrs',status:'Active',emoji:'👨‍⚕️'},
  {id:'D003',name:'Dr. Maria Rodriguez',spec:'General Medicine',phone:'555-1003',email:'mrodriguez@hospital.com',avail:'Tue–Thu',patients:31,rating:4.7,exp:'15 yrs',status:'Active',emoji:'👩‍⚕️'},
  {id:'D004',name:'Dr. James Kim',spec:'Pulmonology',phone:'555-1004',email:'jkim@hospital.com',avail:'Mon–Fri',patients:22,rating:4.8,exp:'10 yrs',status:'Active',emoji:'👨‍⚕️'},
  {id:'D005',name:'Dr. Priya Sharma',spec:'Orthopedics',phone:'555-1005',email:'psharma@hospital.com',avail:'Mon–Thu',patients:19,rating:4.6,exp:'6 yrs',status:'On Leave',emoji:'👩‍⚕️'},
  {id:'D006',name:'Dr. Alex Thompson',spec:'Neurology',phone:'555-1006',email:'athompson@hospital.com',avail:'Wed–Fri',patients:27,rating:4.9,exp:'14 yrs',status:'Active',emoji:'👨‍⚕️'},
];

export const appointments = [
  {id:'A001',patient:'Sarah Johnson',doctor:'Dr. Chen',date:'2025-03-22',time:'09:00 AM',type:'Follow-up',status:'Confirmed',notes:'Hypertension check'},
  {id:'A002',patient:'Michael Torres',doctor:'Dr. Patel',date:'2025-03-22',time:'10:30 AM',type:'Consultation',status:'Pending',notes:'Blood sugar review'},
  {id:'A003',patient:'Emma Wilson',doctor:'Dr. Rodriguez',date:'2025-03-22',time:'11:00 AM',type:'New Patient',status:'Confirmed',notes:'General checkup'},
  {id:'A004',patient:'James Brown',doctor:'Dr. Kim',date:'2025-03-22',time:'02:00 PM',type:'Follow-up',status:'Completed',notes:'Post-op review'},
  {id:'A005',patient:'Linda Martinez',doctor:'Dr. Chen',date:'2025-03-23',time:'09:30 AM',type:'Consultation',status:'Confirmed'},
  {id:'A006',patient:'Robert Davis',doctor:'Dr. Patel',date:'2025-03-23',time:'11:00 AM',type:'Follow-up',status:'Pending'},
  {id:'A007',patient:'Jennifer Lee',doctor:'Dr. Rodriguez',date:'2025-03-24',time:'03:00 PM',type:'Consultation',status:'Cancelled'},
  {id:'A008',patient:'William Clark',doctor:'Dr. Kim',date:'2025-03-25',time:'10:00 AM',type:'Emergency',status:'Confirmed'},
];

export const invoices = [
  {id:'INV-001',patient:'Sarah Johnson',date:'2025-03-10',consult:150,pharmacy:85,total:235,status:'Paid'},
  {id:'INV-002',patient:'Michael Torres',date:'2025-03-08',consult:200,pharmacy:120,total:320,status:'Paid'},
  {id:'INV-003',patient:'Emma Wilson',date:'2025-03-12',consult:150,pharmacy:45,total:195,status:'Unpaid'},
  {id:'INV-004',patient:'James Brown',date:'2025-03-05',consult:350,pharmacy:210,total:560,status:'Partial'},
  {id:'INV-005',patient:'Linda Martinez',date:'2025-03-11',consult:150,pharmacy:90,total:240,status:'Paid'},
  {id:'INV-006',patient:'Robert Davis',date:'2025-03-09',consult:200,pharmacy:0,total:200,status:'Unpaid'},
];

export const medicines = [
  {id:'M001',name:'Metformin 500mg',cat:'Antidiabetic',stock:284,min:50,unit:'tabs',status:'InStock'},
  {id:'M002',name:'Amlodipine 5mg',cat:'Antihypertensive',stock:156,min:30,unit:'tabs',status:'InStock'},
  {id:'M003',name:'Atorvastatin 20mg',cat:'Statin',stock:18,min:50,unit:'tabs',status:'Low'},
  {id:'M004',name:'Salbutamol Inhaler',cat:'Bronchodilator',stock:42,min:20,unit:'units',status:'InStock'},
  {id:'M005',name:'Ibuprofen 400mg',cat:'NSAID',stock:0,min:100,unit:'tabs',status:'OutOfStock'},
  {id:'M006',name:'Omeprazole 20mg',cat:'PPI',stock:8,min:40,unit:'tabs',status:'Low'},
  {id:'M007',name:'Amoxicillin 500mg',cat:'Antibiotic',stock:195,min:50,unit:'caps',status:'InStock'},
  {id:'M008',name:'Losartan 50mg',cat:'ARB',stock:6,min:40,unit:'tabs',status:'Low'},
];

export const prescriptions = [
  {id:'RX-001',patient:'Sarah Johnson',doctor:'Dr. Chen',date:'2025-03-10',status:'Dispensed'},
  {id:'RX-002',patient:'Michael Torres',doctor:'Dr. Patel',date:'2025-03-08',status:'Dispensed'},
  {id:'RX-003',patient:'Emma Wilson',doctor:'Dr. Rodriguez',date:'2025-03-12',status:'Pending'},
  {id:'RX-004',patient:'James Brown',doctor:'Dr. Kim',date:'2025-03-05',status:'Dispensed'},
  {id:'RX-005',patient:'Linda Martinez',doctor:'Dr. Chen',date:'2025-03-11',status:'Pending'},
];
