const analyzePatientRisk = (patient) => {
  const alerts = [];

  // Check severe allergies - RED alerts
  if (patient.allergies && patient.allergies.length > 0) {
    const severeAllergies = patient.allergies.filter(a => a.severity === 'severe');
    const moderateAllergies = patient.allergies.filter(a => a.severity === 'moderate');

    if (severeAllergies.length > 0) {
      alerts.push({
        type: 'red',
        category: 'Allergy',
        title: '⚠️ SEVERE ALLERGIES',
        details: severeAllergies.map(a => a.name).join(', '),
        priority: 1
      });
    }

    if (moderateAllergies.length > 0) {
      alerts.push({
        type: 'yellow',
        category: 'Allergy',
        title: '⚡ Moderate Allergies',
        details: moderateAllergies.map(a => a.name).join(', '),
        priority: 3
      });
    }
  }

  // Check risk flags
  if (patient.riskFlags) {
    if (patient.riskFlags.isCritical) {
      alerts.push({
        type: 'red',
        category: 'Risk',
        title: '🔴 CRITICAL PATIENT',
        details: 'Patient is flagged as critical. Immediate attention required.',
        priority: 1
      });
    }

    if (patient.riskFlags.isChild) {
      alerts.push({
        type: 'yellow',
        category: 'Demographics',
        title: '👶 Pediatric Patient',
        details: 'Patient is a child. Adjust dosages accordingly.',
        priority: 4
      });
    }

    if (patient.riskFlags.isElderly) {
      alerts.push({
        type: 'yellow',
        category: 'Demographics',
        title: '👴 Elderly Patient',
        details: 'Patient is elderly. Check for drug interactions and reduced dosages.',
        priority: 4
      });
    }
  }

  // Check chronic conditions - YELLOW alerts
  if (patient.chronicConditions && patient.chronicConditions.length > 0) {
    alerts.push({
      type: 'yellow',
      category: 'Chronic',
      title: '📋 Chronic Conditions',
      details: patient.chronicConditions.join(', '),
      priority: 3
    });
  }

  // Check current medications for interaction awareness
  if (patient.currentMedications && patient.currentMedications.length > 0) {
    alerts.push({
      type: 'yellow',
      category: 'Medications',
      title: '💊 Active Medications',
      details: patient.currentMedications.map(m => `${m.name} (${m.dosage})`).join(', '),
      priority: 5
    });
  }

  // Sort by priority (1 = highest)
  alerts.sort((a, b) => a.priority - b.priority);

  return alerts;
};

module.exports = { analyzePatientRisk };
