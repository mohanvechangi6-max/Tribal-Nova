import { api } from "./api";

function data(response) {
  return response.data.data;
}

export const healthPortalService = {
  async dashboard() { return data(await api.get("/health-portal/dashboard")); },
  async updatePatientProfile(profile) { return data(await api.patch("/health-portal/patient-profile", profile)); },
  async applyDoctor(profile) { return data(await api.post("/health-portal/applications/doctor", profile)); },
  async applyHospital(profile) { return data(await api.post("/health-portal/applications/hospital", profile)); },
  async updateDoctorProfile(profile) { return data(await api.patch("/health-portal/doctor-profile", profile)); },
  async updateHospitalProfile(profile) { return data(await api.patch("/health-portal/hospital-profile", profile)); },
  async linkDoctor(doctorId, action = "add") { return data(await api.post("/health-portal/hospital-doctors", { doctorId, action })); },
  async availability(doctorId, date) { return data(await api.get(`/health-portal/doctors/${doctorId}/availability`, { params: { date } })); },
  async createAppointment(values) { return data(await api.post("/health-portal/appointments", values)); },
  async updateAppointment(id, values) { return data(await api.patch(`/health-portal/appointments/${id}`, values)); },
  async records(patientId) { return data(await api.get("/health-portal/records", { params: patientId ? { patientId } : {} })); },
  async createRecord(values) { return data(await api.post("/health-portal/records", values)); },
  async createReview(values) { return data(await api.post("/health-portal/reviews", values)); },
  async consultationMessages(appointmentId) { return data(await api.get(`/health-portal/appointments/${appointmentId}/consultation`)); },
  async sendConsultationMessage(appointmentId, body) { return data(await api.post(`/health-portal/appointments/${appointmentId}/consultation`, { body })); },
  async applications() { return data(await api.get("/health-portal/applications")); },
  async reviewApplication(type, id, values) { return data(await api.patch(`/health-portal/applications/${type}/${id}`, values)); },
};
