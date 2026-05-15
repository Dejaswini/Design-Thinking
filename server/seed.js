require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/udhcp');
  console.log('✅ MongoDB Connected');
};

const seed = async () => {
  await connectDB();

  const User = require('./models/User');
  const Patient = require('./models/Patient');
  const Doctor = require('./models/Doctor');
  const InsuranceScheme = require('./models/InsuranceScheme');

  // Clear existing
  await User.deleteMany({});
  await Patient.deleteMany({});
  await Doctor.deleteMany({});
  await InsuranceScheme.deleteMany({});
  console.log('🗑️  Cleared existing data');

  // --- CREATE USERS ---
  const roles = [
    { name: 'Admin Kumar',       email: 'admin@udhcp.com',    password: 'admin123',    role: 'admin',    phone: '9000000001', gender: 'male' },
    { name: 'Dr. Priya Nair',    email: 'doctor@udhcp.com',   password: 'doctor123',   role: 'doctor',   phone: '9000000002', gender: 'female', specialization: 'General Medicine', licenseNumber: 'MCI-2024-001', department: 'OPD' },
    { name: 'Dr. Rajan Mehta',   email: 'doctor2@udhcp.com',  password: 'doctor123',   role: 'doctor',   phone: '9000000003', gender: 'male',   specialization: 'Pediatrics',       licenseNumber: 'MCI-2024-002', department: 'Pediatrics' },
    { name: 'Staff Kavitha',     email: 'staff@udhcp.com',    password: 'staff123',    role: 'staff',    phone: '9000000004', gender: 'female' },
    { name: 'PharmaCare Desk',   email: 'pharmacy@udhcp.com', password: 'pharma123',   role: 'pharmacy', phone: '9000000005', gender: 'male' },
    { name: 'Arjun Sharma',      email: 'patient@udhcp.com',  password: 'patient123',  role: 'patient',  phone: '9000000006', gender: 'male',   dateOfBirth: new Date('1985-06-15') },
    { name: 'Baby Lakshmi',      email: 'patient2@udhcp.com', password: 'patient123',  role: 'patient',  phone: '9000000007', gender: 'female', dateOfBirth: new Date('2020-03-10') },
    { name: 'Gopal Das',         email: 'patient3@udhcp.com', password: 'patient123',  role: 'patient',  phone: '9000000008', gender: 'male',   dateOfBirth: new Date('1955-01-20') },
  ];

  for (const r of roles) {
    const user = new User({
      name: r.name, email: r.email, phone: r.phone,
      role: r.role, gender: r.gender,
      dateOfBirth: r.dateOfBirth,
      assignedPHC: 'PHC-Main',
      address: { street: '12 MG Road', city: 'Bangalore', state: 'Karnataka', pincode: '560001' },
      password: r.password
    });
    await user.save();

    if (r.role === 'doctor') {
      const doctor = await Doctor.create({
        userId: user._id,
        specialization: r.specialization,
        licenseNumber: r.licenseNumber,
        department: r.department,
        assignedPHC: 'PHC-Main',
        availableSlots: [
          { day: 'Monday', startTime: '09:00', endTime: '17:00' },
          { day: 'Tuesday', startTime: '09:00', endTime: '17:00' },
          { day: 'Wednesday', startTime: '09:00', endTime: '17:00' },
          { day: 'Thursday', startTime: '09:00', endTime: '17:00' },
          { day: 'Friday', startTime: '09:00', endTime: '17:00' },
          { day: 'Saturday', startTime: '09:00', endTime: '13:00' }
        ]
      });
      user.linkedDoctorId = doctor._id;
      await user.save();
      console.log(`👨‍⚕️  Created doctor: ${r.name}`);
    }

    if (r.role === 'patient') {
      const uhid = 'UHID-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substring(2, 6).toUpperCase();
      const age = r.dateOfBirth ? (new Date().getFullYear() - r.dateOfBirth.getFullYear()) : 30;
      const isChild = age < 12;
      const isElderly = age > 60;

      const patientData = {
        userId: user._id,
        uhid, qrToken: uuidv4(),
        bloodGroup: ['A+','B+','O+','AB+'][Math.floor(Math.random()*4)],
        registeredPHC: 'PHC-Main',
        riskFlags: { isChild, isElderly, isCritical: false },
        emergencyContact: { name: 'Family Member', phone: '9999999999', relation: 'Spouse' },
        address: { street: '12 MG Road', city: 'Bangalore', state: 'Karnataka', pincode: '560001' }
      };

      // Add conditions per patient
      if (r.email === 'patient@udhcp.com') {
        patientData.allergies = [{ name: 'Penicillin', severity: 'severe' }, { name: 'Dust', severity: 'mild' }];
        patientData.chronicConditions = ['Hypertension', 'Type 2 Diabetes'];
        patientData.currentMedications = [
          { name: 'Metformin', dosage: '500mg', frequency: 'Twice daily', startDate: new Date('2023-01-01') },
          { name: 'Amlodipine', dosage: '5mg', frequency: 'Once daily', startDate: new Date('2023-06-01') }
        ];
        patientData.bloodGroup = 'O+';
        patientData.insuranceDetails = { provider: 'Star Health', policyNumber: 'SH-2024-78901', coverageAmount: 500000, validTill: new Date('2025-12-31') };
        patientData.eligibleSchemes = ['Ayushman Bharat', 'PMJAY'];
      }
      if (r.email === 'patient2@udhcp.com') {
        patientData.allergies = [{ name: 'Shellfish', severity: 'moderate' }];
        patientData.riskFlags = { isChild: true, isElderly: false, isCritical: false };
        patientData.bloodGroup = 'B+';
      }
      if (r.email === 'patient3@udhcp.com') {
        patientData.allergies = [{ name: 'Aspirin', severity: 'severe' }, { name: 'Latex', severity: 'moderate' }];
        patientData.chronicConditions = ['Arthritis', 'COPD', 'Hypertension'];
        patientData.riskFlags = { isChild: false, isElderly: true, isCritical: false };
        patientData.bloodGroup = 'AB+';
      }

      const patient = await Patient.create(patientData);
      user.linkedPatientId = patient._id;
      await user.save();
      console.log(`👤 Created patient: ${r.name} | UHID: ${uhid}`);
    }

    if (!['doctor','patient'].includes(r.role)) {
      console.log(`✅ Created ${r.role}: ${r.name}`);
    }
  }

  // --- INSURANCE SCHEMES ---
  const schemes = [
    { name: 'Ayushman Bharat (PMJAY)', type: 'government', description: 'National Health Protection Scheme covering ₹5 lakh per family per year for secondary and tertiary care hospitalization.', coverageDetails: 'Hospitalization, Surgery, ICU, Daycare procedures', eligibilityCriteria: 'Below Poverty Line (BPL) families', maxCoverage: 500000, validStates: [], isActive: true },
    { name: 'Pradhan Mantri Jan Arogya Yojana', type: 'government', description: 'Health coverage for economically vulnerable families. Cashless treatment at empanelled hospitals.', coverageDetails: 'Pre-existing conditions covered from day 1', eligibilityCriteria: 'Families with annual income < ₹1.2 lakh', maxCoverage: 500000, validStates: [], isActive: true },
    { name: 'Karnataka Arogya Karnataka', type: 'government', description: 'State health scheme for Karnataka residents providing free treatment at government hospitals.', coverageDetails: 'OPD, IPD, Surgeries, Medicines', eligibilityCriteria: 'Karnataka resident with valid Aadhaar', maxCoverage: 150000, validStates: ['Karnataka'], isActive: true },
    { name: 'Rashtriya Swasthya Bima Yojana (RSBY)', type: 'government', description: 'Health insurance for unorganized sector workers and their families.', coverageDetails: 'Hospitalization up to ₹30,000 per family per year', eligibilityCriteria: 'BPL workers in unorganized sector', maxCoverage: 30000, validStates: [], isActive: true },
    { name: 'Star Health Family Health Optima', type: 'private', description: 'Comprehensive family floater health plan covering all family members under a single sum insured.', coverageDetails: 'Hospitalization, Pre/Post hospitalization, Day care, AYUSH treatment', eligibilityCriteria: 'Age 18-65 years, premium based on age and sum insured', maxCoverage: 1000000, validStates: [], isActive: true },
  ];

  await InsuranceScheme.insertMany(schemes);
  console.log(`🛡️  Created ${schemes.length} insurance schemes`);

  console.log('\n🎉 Seed complete! Demo credentials:');
  console.log('┌─────────────────────────────────────────────────────────────┐');
  console.log('│ Role      │ Email                  │ Password              │');
  console.log('├─────────────────────────────────────────────────────────────┤');
  console.log('│ Admin     │ admin@udhcp.com         │ admin123              │');
  console.log('│ Doctor    │ doctor@udhcp.com        │ doctor123             │');
  console.log('│ Doctor 2  │ doctor2@udhcp.com       │ doctor123             │');
  console.log('│ Staff     │ staff@udhcp.com         │ staff123              │');
  console.log('│ Pharmacy  │ pharmacy@udhcp.com      │ pharma123             │');
  console.log('│ Patient 1 │ patient@udhcp.com       │ patient123            │');
  console.log('│ Patient 2 │ patient2@udhcp.com      │ patient123            │');
  console.log('│ Patient 3 │ patient3@udhcp.com      │ patient123            │');
  console.log('└─────────────────────────────────────────────────────────────┘');
  console.log('\n📌 Open: http://localhost:5173');

  mongoose.disconnect();
};

seed().catch(err => { console.error('❌ Seed failed:', err); mongoose.disconnect(); });
