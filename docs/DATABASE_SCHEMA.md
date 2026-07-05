# Database Schema

## Collections

### users
- name, email, password (hashed), role, phone, theme, isActive
- doctorProfile (ref Doctor), patientProfile (ref Patient)

### doctors
- name, specialty, specialization, department, qualification, experienceYears
- languages[], gender, consultationFee, roomNumber, contact, schedule[]
- isDepartmentHead, isActive, photoUrl, bio

### departments
- name, description, headDoctor (ref), services[], location, floor
- workingHours, contactExtension, images[], isActive

### patients
- patientId, name, email, phone, dateOfBirth, gender, bloodGroup
- allergies[], medicalHistory[], emergencyContact{}, insurance{}, reports[]

### appointments
- user, patient, doctor, department, date, slotTime, reason, status
- consultationType, approvedBy

### lab_tests / lab_orders / medicines / blood_stocks / insurances
- Full CRUD models for laboratory, pharmacy, blood bank, insurance modules

### faqs / feedbacks / announcements / news / testimonials / health_tips
- Content and engagement collections

### hospital_infos
- Single document with hospital details, facilities, branches, statistics

### chathistories
- user, messages[] (role, content, sources, followUpQuestions)

## Indexes
- Text indexes on doctors, patients, medicines, FAQs
- Compound index on appointments (date, doctor)

## Seed Data Volumes
- 100 doctors, 500 patients, 20 departments, 300 FAQs
- 100 medicines, 500 appointments, 50 lab tests, 20 insurance providers, 100 feedback
