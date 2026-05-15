require('dotenv').config();
const mongoose = require('mongoose');

const viewDatabase = async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/udhcp');
  
  const User = require('./models/User');
  const Patient = require('./models/Patient');
  const Doctor = require('./models/Doctor');
  const Appointment = require('./models/Appointment');
  const Prescription = require('./models/Prescription');
  const InsuranceScheme = require('./models/InsuranceScheme');
  const Visit = require('./models/Visit');

  const collections = [
    { name: 'Users', model: User, select: 'name email role assignedPHC' },
    { name: 'Patients', model: Patient, select: 'uhid bloodGroup riskFlags' },
    { name: 'Doctors', model:Doctor , select: 'specialization licenseNumber department' },
    { name: 'Appointments', model: Appointment, select: 'date type status preferredPharmacy reason' },
    { name: 'Prescriptions', model: Prescription, select: 'patientName doctorName medications status phcName' },
    { name: 'Insurance Schemes', model: InsuranceScheme, select: 'name type maxCoverage' }
  ];

  console.log('\n========= UDHCP DATABASE DUMP =========\n');

  for (const col of collections) {
    const data = await col.model.find({}).limit(5).select(col.select).lean();
    console.log(`--- ${col.name} (${await col.model.countDocuments()} total) ---`);
    if (data.length === 0) {
      console.log(' (Empty)');
    } else {
      console.table(data);
    }
    console.log('\n');
  }

  mongoose.disconnect();
};

viewDatabase().catch(err => {
  console.error(err);
  mongoose.disconnect();
});
