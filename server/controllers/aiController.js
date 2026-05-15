// AI Clinical Documentation Controller
// Uses rule-based NLP extraction (no external API dependency)

const medicalKeywords = {
  symptoms: ['fever', 'cough', 'cold', 'headache', 'pain', 'nausea', 'vomiting', 'diarrhea', 'fatigue', 'dizziness', 'breathlessness', 'chest pain', 'sore throat', 'body ache', 'weakness', 'swelling', 'rash', 'itching', 'bleeding', 'burning', 'numbness', 'tingling', 'congestion', 'runny nose', 'sneezing', 'wheezing', 'abdominal pain', 'back pain', 'joint pain', 'muscle pain', 'loss of appetite', 'weight loss', 'insomnia', 'anxiety', 'depression'],
  diagnoses: ['hypertension', 'diabetes', 'asthma', 'bronchitis', 'pneumonia', 'malaria', 'dengue', 'typhoid', 'tuberculosis', 'anemia', 'arthritis', 'gastritis', 'infection', 'allergy', 'migraine', 'sinusitis', 'eczema', 'conjunctivitis', 'urinary tract infection', 'viral fever', 'common cold', 'flu', 'influenza'],
  medications: ['paracetamol', 'amoxicillin', 'ibuprofen', 'aspirin', 'metformin', 'omeprazole', 'azithromycin', 'cetirizine', 'pantoprazole', 'dolo', 'crocin', 'combiflam', 'augmentin', 'ciprofloxacin', 'metronidazole', 'doxycycline', 'prednisolone', 'salbutamol', 'montelukast', 'losartan', 'amlodipine', 'atorvastatin']
};

exports.processTranscript = async (req, res) => {
  try {
    const { transcript } = req.body;
    if (!transcript) return res.status(400).json({ success: false, message: 'Transcript is required' });
    const lower = transcript.toLowerCase();
    const foundSymptoms = medicalKeywords.symptoms.filter(s => lower.includes(s));
    const foundDiagnoses = medicalKeywords.diagnoses.filter(d => lower.includes(d));
    const foundMedications = medicalKeywords.medications.filter(m => lower.includes(m));
    const summary = `Patient presents with ${foundSymptoms.length > 0 ? foundSymptoms.join(', ') : 'unspecified symptoms'}. ${foundDiagnoses.length > 0 ? 'Possible diagnosis: ' + foundDiagnoses.join(', ') + '.' : ''} ${foundMedications.length > 0 ? 'Medications discussed: ' + foundMedications.join(', ') + '.' : ''}`;
    res.json({ success: true, extracted: { symptoms: foundSymptoms, diagnoses: foundDiagnoses, medications: foundMedications, summary } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
