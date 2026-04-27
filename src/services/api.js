import axios from 'axios';

const BASE = import.meta.env.VITE_API_URL || "/api";
const api = axios.create({ baseURL: BASE });

/* ================= REGISTER ================= */

export const registerStudent = async (data) => {
  try {
    const res = await api.post("/students/register", data);
    return res.data;
  } catch (err) {
    throw new Error(err.response?.data?.message || "Registration failed");
  }
};

/* ================= LOGIN ================= */

export const loginStudent = async (data) => {
  try {
    const res = await api.post("/students/login", data);
    return res.data;
  } catch (err) {
    throw new Error(err.response?.data?.message || "Invalid login");
  }
};

export const oauthLoginStudent = async (data) => {
  try {
    const res = await api.post("/students/oauth-login", data);
    return res.data;
  } catch (err) {
    throw new Error(err.response?.data?.message || "OAuth login failed");
  }
};

export const verifyMfaStudent = async (data) => {
  try {
    const res = await api.post("/students/verify-mfa", data);
    return res.data;
  } catch (err) {
    throw new Error(err.response?.data?.message || "Invalid MFA code");
  }
};

export const sendForgotPasswordOtp = async (data) => {
  try {
    const res = await api.post("/students/forgot-password-otp", data);
    return res.data;
  } catch (err) {
    throw new Error(err.response?.data?.message || "Could not send OTP");
  }
};

export const resetPasswordWithOtp = async (data) => {
  try {
    const res = await api.put("/students/reset-password", data);
    return res.data;
  } catch (err) {
    throw new Error(err.response?.data?.message || "Could not verify OTP or reset password");
  }
};

export const uploadMasterResume = async (studentId, file) => {
  const form = new FormData();
  form.append("file", file);
  try {
    const res = await api.post(`/students/${studentId}/master-resume`, form, {
      headers: { "Content-Type": "multipart/form-data" }
    });
    return res.data;
  } catch (err) {
    throw new Error(err.response?.data?.message || "Upload failed");
  }
};

/* ================= JOBS ================= */

export const getJobs = async () => {
  const res = await api.get("/jobs");
  return res.data;
};

export const getRecommendedJobs = async (studentId) => {
  try {
    const res = await api.get(`/jobs/recommendations/${studentId}`);
    return res.data;
  } catch (err) {
    console.warn("Backend not yet restarted for AI features. Falling back to all jobs:", err);
    return getJobs();
  }
};

export const addJob = async (job) => {
  try {
    const res = await api.post("/jobs", job);
    return res.data;
  } catch (err) {
    throw new Error(err.response?.data?.message || "Job creation failed");
  }
};

export const deleteJob = async(id) => {
  try {
    await api.delete(`/jobs/${id}`);
  } catch (err) {
    throw new Error(err.response?.data?.message || "Delete job failed");
  }
};

/* ================= APPLICATIONS ================= */

export const applyJob = async (sid, jid, file) => {
  const form = new FormData();
  form.append("studentId", sid);
  form.append("jobId", jid);
  form.append("resume", file);

  try {
    const res = await api.post("/applications/apply", form, {
      headers: { "Content-Type": "multipart/form-data" }
    });
    return res.data;
  } catch (err) {
    throw new Error(err.response?.data?.message || "Apply failed");
  }
};

export const getApplications = async () => {
  const res = await api.get("/applications");
  return res.data;
};

export const approveApp = async (id, status="APPROVED") => {
  try {
    await api.put(`/applications/${id}?status=${status}`);
  } catch (err) {
    throw new Error(err.response?.data?.message || "Approve failed");
  }
};

export const getStudentApps = async (sid) => {
  const res = await api.get(`/applications/student/${sid}`);
  return res.data;
};

/* ================= HOURS ================= */

export const addHours = async (sid, jid, hours) => {
  try {
    const res = await api.post(`/hours?studentId=${sid}&jobId=${jid}&hours=${hours}`);
    return res.data;
  } catch (err) {
    throw new Error(err.response?.data?.message || "Add hours failed");
  }
};

export const getStudentHours = async (sid) => {
  const res = await api.get(`/hours/student/${sid}`);
  return res.data;
};

export const getAllHours = async () => {
  const res = await api.get("/hours");
  return res.data;
};

export const approveHours = async (id) => {
  try {
    const res = await api.put(`/hours/${id}/approve`);
    return res.data;
  } catch (err) {
    throw new Error(err.response?.data?.message || "Failed to approve hours");
  }
};

export const payHours = async (id) => {
  try {
    const res = await api.post(`/hours/${id}/pay`);
    return res.data;
  } catch (err) {
    throw new Error(err.response?.data?.message || "Failed to process payment");
  }
};

/* ================= DELETE ACCOUNT ================= */

export const deleteAccount = async(id) => {
  try {
    await api.delete(`/students/${id}`);
  } catch (err) {
    throw new Error(err.response?.data?.message || "Delete failed");
  }
};

export const getStudents = async () => {
  try {
    const res = await api.get("/students");
    return res.data;
  } catch (err) {
    throw new Error(err.response?.data?.message || "Failed to fetch students");
  }
};

/* ================= PROFILE ================= */

export const getStudent = async (id) => {
  const res = await api.get(`/students/${id}`);
  return res.data;
};

export const updateProfile = async (id, data) => {
  const res = await api.put(`/students/${id}/profile`, data);
  return res.data;
};

export const getDashboardStats = async (id) => {
  const res = await api.get(`/students/${id}/dashboard-stats`);
  return res.data;
};

/* ================= SAVED JOBS ================= */

export const saveJob = async (studentId, jobId) => {
  const res = await api.post(`/saved-jobs?studentId=${studentId}&jobId=${jobId}`);
  return res.data;
};

export const getSavedJobs = async (studentId) => {
  const res = await api.get(`/saved-jobs/student/${studentId}`);
  return res.data;
};

export const unsaveJob = async (studentId, jobId) => {
  await api.delete(`/saved-jobs?studentId=${studentId}&jobId=${jobId}`);
};

/* ================= NOTIFICATIONS ================= */

export const getNotifications = async (studentId) => {
  const res = await api.get(`/notifications/student/${studentId}`);
  return res.data;
};

export const getUnreadNotifCount = async (studentId) => {
  const res = await api.get(`/notifications/student/${studentId}/count`);
  return res.data.count;
};

export const markNotifRead = async (id) => {
  await api.put(`/notifications/${id}/read`);
};

export const markAllNotifsRead = async (studentId) => {
  await api.put(`/notifications/student/${studentId}/read-all`);
};

export const deleteNotif = async (id) => {
  await api.delete(`/notifications/${id}`);
};

/* ================= CERTIFICATES ================= */

export const getCertificates = async (studentId) => {
  const res = await api.get(`/certificates/student/${studentId}`);
  return res.data;
};

export const verifyCertificate = async (verifyId) => {
  const res = await api.get(`/certificates/verify/${verifyId}`);
  return res.data;
};

/* ================= ADMIN API ================= */

export const adminGetStats = async () => {
  const res = await api.get("/admin/stats");
  return res.data;
};

export const adminGetStudents = async () => {
  const res = await api.get("/admin/students");
  return res.data;
};

export const adminGetStudent = async (id) => {
  const res = await api.get(`/admin/students/${id}`);
  return res.data;
};

export const adminUpdateStudent = async (id, data) => {
  const res = await api.put(`/admin/students/${id}`, data);
  return res.data;
};

export const adminBlockStudent = async (id) => {
  const res = await api.put(`/admin/students/${id}/block`);
  return res.data;
};

export const adminUnblockStudent = async (id) => {
  const res = await api.put(`/admin/students/${id}/unblock`);
  return res.data;
};

export const adminResetPassword = async (id, password) => {
  const res = await api.put(`/admin/students/${id}/reset-password`, { password });
  return res.data;
};

export const adminDeleteStudent = async (id) => {
  const res = await api.delete(`/admin/students/${id}`);
  return res.data;
};

export const adminGetStudentActivity = async (id) => {
  const res = await api.get(`/admin/students/${id}/activity`);
  return res.data;
};

export const adminGetJobs = async () => {
  const res = await api.get("/admin/jobs");
  return res.data;
};

export const adminCreateJob = async (job) => {
  try {
    const res = await api.post("/admin/jobs", job);
    return res.data;
  } catch (err) {
    throw err;
  }
};

export const adminUpdateJob = async (id, data) => {
  const res = await api.put(`/admin/jobs/${id}`, data);
  return res.data;
};

export const adminUpdateJobStatus = async (id, status) => {
  const res = await api.put(`/admin/jobs/${id}/status?status=${status}`);
  return res.data;
};

export const adminDeleteJob = async (id) => {
  const res = await api.delete(`/admin/jobs/${id}`);
  return res.data;
};

export const adminGetApplications = async () => {
  const res = await api.get("/admin/applications");
  return res.data;
};

export const adminUpdateAppStatus = async (id, status) => {
  const res = await api.put(`/admin/applications/${id}/status?status=${status}`);
  return res.data;
};

export const adminDeleteApplication = async (id) => {
  const res = await api.delete(`/admin/applications/${id}`);
  return res.data;
};

export const adminGetHours = async () => {
  const res = await api.get("/admin/hours");
  return res.data;
};

export const adminApproveHours = async (id) => {
  const res = await api.put(`/admin/hours/${id}/approve`);
  return res.data;
};

export const adminRejectHours = async (id) => {
  const res = await api.put(`/admin/hours/${id}/reject`);
  return res.data;
};

export const adminBroadcastNotification = async (title, type, priority) => {
  const res = await api.post("/admin/notifications/broadcast", { title, type, priority });
  return res.data;
};

export const adminSendNotification = async (notification) => {
  const res = await api.post("/admin/notifications/send", notification);
  return res.data;
};

export const adminGetCertificates = async () => {
  const res = await api.get("/admin/certificates");
  return res.data;
};

export const adminIssueCertificate = async (cert) => {
  const res = await api.post("/admin/certificates", cert);
  return res.data;
};

export const adminDeleteCertificate = async (id) => {
  const res = await api.delete(`/admin/certificates/${id}`);
  return res.data;
};

export const adminGetReferrals = async () => {
  const res = await api.get("/admin/referrals");
  return res.data;
};

export const adminGetMessages = async () => {
  const res = await api.get("/admin/messages");
  return res.data;
};

export const adminDeleteMessage = async (id) => {
  const res = await api.delete(`/admin/messages/${id}`);
  return res.data;
};

/* ===== SUPPORT TICKETS ===== */
export const adminGetTickets = async (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.status) params.append('status', filters.status);
  if (filters.priority) params.append('priority', filters.priority);
  if (filters.category) params.append('category', filters.category);
  const res = await api.get(`/support?${params.toString()}`);
  return res.data;
};
export const adminGetTicket = async (id) => { const res = await api.get(`/support/${id}`); return res.data; };
export const adminGetTicketStats = async () => { const res = await api.get('/support/stats'); return res.data; };
export const adminUpdateTicketStatus = async (id, status) => { const res = await api.put(`/support/${id}/status?status=${status}`); return res.data; };
export const adminUpdateTicketPriority = async (id, priority) => { const res = await api.put(`/support/${id}/priority?priority=${priority}`); return res.data; };
export const adminAssignTicket = async (id, assignedAdmin) => { const res = await api.put(`/support/${id}/assign`, { assignedAdmin }); return res.data; };
export const adminReplyTicket = async (id, reply) => { const res = await api.put(`/support/${id}/reply`, { reply }); return res.data; };
export const adminAddTicketNote = async (id, note) => { const res = await api.put(`/support/${id}/note`, { note }); return res.data; };
export const adminDeleteTicket = async (id) => { const res = await api.delete(`/support/${id}`); return res.data; };
export const createSupportTicket = async (data) => { const res = await api.post('/support', data); return res.data; };
export const getMyTickets = async (studentId) => { const res = await api.get(`/support/student/${studentId}`); return res.data; };

/* ===== SYSTEM SETTINGS ===== */
export const adminGetSettings = async () => { const res = await api.get('/settings'); return res.data; };
export const adminGetSettingsByCategory = async (cat) => { const res = await api.get(`/settings/category/${cat}`); return res.data; };
export const adminUpdateSetting = async (key, value, extra = {}) => { const res = await api.put(`/settings/${key}`, { value: String(value), ...extra }); return res.data; };
export const adminBulkUpdateSettings = async (updates) => { const res = await api.put('/settings/bulk', updates); return res.data; };

/* ===== MESSAGES (Student) ===== */
export const getConversationList = async (userId) => { const res = await api.get(`/messages/conversations/${userId}`); return res.data; };
export const getConversation = async (userId, otherId) => { const res = await api.get(`/messages/conversation?userId=${userId}&otherId=${otherId}`); return res.data; };
export const sendMessage = async (senderId, receiverId, content) => { const res = await api.post('/messages', { senderId: String(senderId), receiverId: String(receiverId), content }); return res.data; };
export const markMessageRead = async (id) => { const res = await api.put(`/messages/${id}/read`); return res.data; };
export const getUnreadMsgCount = async (userId) => { const res = await api.get(`/messages/unread/${userId}`); return res.data; };

/* ===== REFERRALS (Student) ===== */
export const getReferrals = async (studentId) => { const res = await api.get(`/referrals/student/${studentId}`); return res.data; };
export const getReferralStats = async (studentId) => { const res = await api.get(`/referrals/student/${studentId}/stats`); return res.data; };
export const createReferral = async (referrerId, referredEmail) => { const res = await api.post('/referrals', { referrerId: String(referrerId), referredEmail }); return res.data; };
