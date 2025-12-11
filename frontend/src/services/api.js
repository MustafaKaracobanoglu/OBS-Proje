import axios from 'axios';

const BASE_URL = 'http://127.0.0.1:5000/';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// --- INTERCEPTOR (Token Ekleme) ---
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// --- YARDIMCI FONKSİYONLAR ---
export const getUserRole = () => {
  const token = localStorage.getItem('token');
  if (!token) return null;
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    const payload = JSON.parse(jsonPayload);
    return payload.role_id;
  } catch (error) { return null; }
};

export const getCurrentUserId = () => {
  const token = localStorage.getItem('token');
  if (!token) return null;
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    const payload = JSON.parse(jsonPayload);
    return payload.id;
  } catch (error) { return null; }
};

// ============================================================
// --- API SERVİSLERİ ---
// ============================================================

// 1. AUTH
export const loginUser = async (email, password) => {
  const response = await api.post('/api/login', { email, password });
  return response.data;
};

// 2. DASHBOARD
export const getDashboardStats = async () => {
  const response = await api.get('/api/dashboard/stats');
  return response.data;
};

// 3. DUYURULAR (Sayfalama ve Dosya Destekli)
export const getAnnouncements = async (page = 1, limit = 10) => {
  const response = await api.get(`/api/announcements?page=${page}&limit=${limit}`);
  return response.data;
};

export const addAnnouncement = async (title, content, file) => {
  const formData = new FormData();
  formData.append('title', title);
  formData.append('content', content);
  formData.append('course_id', 'null');
  if (file) {
    formData.append('file', file);
  }
  const response = await api.post('/api/announcements', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const deleteAnnouncement = async (id) => {
  const response = await api.delete(`/api/announcements/${id}`);
  return response.data;
};

// 4. BÖLÜMLER
export const getDepartments = async () => {
  const response = await api.get('/api/departments');
  return response.data.departments;
};
export const createDepartment = async (name) => {
  const response = await api.post('/api/departments', { department_name: name });
  return response.data;
};

// 5. DERSLER
export const getCourses = async (page = null, limit = 10) => {
  let url = '/api/courses';
  if (page) {
      url += `?page=${page}&limit=${limit}`;
  }
  const response = await api.get(url);
  return response.data; // { courses: [...], total: 50 } döner
};
export const getMyTeachingCourses = async () => {
  const response = await api.get('/api/courses/teaching');
  return response.data.courses;
};
export const addCourse = async (courseData) => {
  const response = await api.post('/api/courses', courseData);
  return response.data;
};
export const updateCourse = async (courseId, data) => {
  const response = await api.put(`/api/courses/${courseId}`, data);
  return response.data;
};
export const deleteCourse = async (id) => {
  const response = await api.delete(`/api/courses/${id}`);
  return response.data;
};
export const getStudentsByCourse = async (courseId) => {
  const response = await api.get(`/api/courses/${courseId}/students`);
  return response.data.students;
};

// 6. SINAVLAR VE NOTLAR
export const getExams = async () => {
  const response = await api.get('/api/exams');
  return response.data.exams;
};
export const addExam = async (examData) => {
  const response = await api.post('/api/exams', examData);
  return response.data;
};
export const updateExam = async (examId, data) => {
  const response = await api.put(`/api/exams/${examId}`, data);
  return response.data;
};
export const deleteExam = async (examId) => {
  const response = await api.delete(`/api/exams/${examId}`);
  return response.data;
};
export const addExamResult = async (courseId, studentId, examType, grade) => {
  const response = await api.post('/api/exam_results', {
    course_id: courseId,
    student_id: studentId,
    exam_type: examType,
    grade: grade
  });
  return response.data;
};
export const getMyGrades = async () => {
  const response = await api.get('/api/exam_results/my-grades');
  return response.data.my_grades;
};

// 7. ÖĞRENCİ YÖNETİMİ
export const getStudents = async (page = 1, limit = 20, deptId = null) => {
  let url = `/api/students?page=${page}&limit=${limit}`;
  if (deptId) url += `&department_id=${deptId}`;
  const response = await api.get(url);
  return response.data;
};
export const addStudent = async (studentData) => {
  const response = await api.post('/api/students', studentData);
  return response.data;
};
export const updateStudent = async (studentId, data) => {
  const response = await api.put(`/api/students/${studentId}`, data);
  return response.data;
};
export const deleteStudent = async (studentId) => {
  const response = await api.delete(`/api/students/${studentId}`);
  return response.data;
};

// 8. ADMİN ÖĞRENCİ DERS İŞLEMLERİ
export const getStudentCoursesAdmin = async (studentId) => {
  const response = await api.get(`/api/registrations/student/${studentId}`);
  return response.data.student_courses;
};
export const adminRegisterStudent = async (studentId, courseId) => {
  const response = await api.post('/api/registrations', { student_id: studentId, course_id: courseId });
  return response.data;
};
export const adminDropCourse = async (studentId, courseId) => {
  const response = await api.delete(`/api/registrations/student/${studentId}/drop/${courseId}`);
  return response.data;
};

// 9. DERS KAYIT DÖNEMİ (Genel)
export const getRegistrationStatus = async () => {
  const response = await api.get('/api/registrations/period');
  return response.data.is_active;
};
export const toggleRegistrationPeriod = async (status) => {
  const response = await api.post('/api/registrations/period', { status });
  return response.data;
};
export const getMyCourses = async () => {
  const response = await api.get('/api/registrations/my-courses');
  return response.data.my_courses;
};
export const enrollCourse = async (courseId) => {
  const response = await api.post('/api/registrations/enroll', { course_id: courseId });
  return response.data;
};
export const dropCourse = async (courseId) => {
  const response = await api.delete(`/api/registrations/drop/${courseId}`);
  return response.data;
};

// 10. AKADEMİK KADRO (Takip ve Yönetim)
export const getProfessorsForFollow = async () => {
  const response = await api.get('/api/followers/professors');
  return response.data.professors;
};
export const toggleFollowProfessor = async (professorId) => {
  const response = await api.post(`/api/followers/toggle/${professorId}`);
  return response.data;
};

export const updateProfessor = async (profId, data) => {
  const response = await api.put(`/api/admin/professors/${profId}`, data);
  return response.data;
};

// 11. BİLDİRİMLER

export const getNotifications = async () => {
  // DİKKAT: Başına /api eklendi
  const response = await api.get('/api/notifications'); 
  return response.data;
};

export const markNotificationRead = async (id) => {
  // DİKKAT: Başına /api eklendi
  const response = await api.put(`/api/notifications/${id}/read`);
  return response.data;
};

export const markNotificationsRead = async () => {
  // DİKKAT: Başına /api eklendi
  const response = await api.post('/api/notifications/read-all');
  return response.data;
};

// 12. PROFİL
export const getMyProfile = async () => {
  const response = await api.get('/api/profile');
  return response.data;
};
export const changePassword = async (oldPassword, newPassword) => {
  const response = await api.post('/api/profile/change-password', {
    old_password: oldPassword,
    new_password: newPassword
  });
  return response.data;
};

// AKADEMİSYEN YÖNETİMİ
export const getAdminProfessors = async (page = 1, limit = 10) => {
  const response = await api.get(`/api/admin/professors?page=${page}&limit=${limit}`);
  return response.data; // { professors, total, pages } döner
};

export const addProfessor = async (data) => {
  const response = await api.post('/api/admin/professors', data);
  return response.data;
};

export const deleteProfessor = async (id) => {
  const response = await api.delete(`/api/admin/professors/${id}`);
  return response.data;
};

export const deleteDepartment = async (id) => {
  const response = await api.delete(`api/departments/${id}`); 
  return response.data;
};
export const login = async (username, password) => {
  const response = await api.post('/api/login', { username, password });
  return response.data;
};
export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('role');
};
export const getStudentExams = async () => {
  const response = await api.get('/api/exams'); 
  return response.data;
};
export const getMyRegisteredCourses = async () => {
  const response = await api.get('/api/courses');
  return response.data;
};
export const getProfessorDetail = async (id) => {
  const response = await api.get(`/api/professors/${id}`);
  return response.data;
};

export default api;