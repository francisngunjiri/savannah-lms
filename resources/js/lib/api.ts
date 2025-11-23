// API service with Sanctum token support
import axios, { AxiosInstance, AxiosError } from 'axios';
import {
  AuthResponse,
  ApiError,
  User,
  QuizResponse,
  SyncQueueItem,
} from '@/types';

class ApiService {
  private api: AxiosInstance;
  private token: string | null = null;

  constructor() {
    this.api = axios.create({
      baseURL: '/api',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    // Load token from localStorage
    this.token = localStorage.getItem('sanctum_token');
    this.setAuthHeader();

    // Add response interceptor for token refresh/error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        // On 401, clear local token and auth header but do not force a full-page redirect.
        // Let the app (AuthProvider / components) decide how to navigate so public pages
        // like `/register` are not immediately redirected away due to a stale token.
        if (error.response?.status === 401) {
          try {
            this.token = null;
            localStorage.removeItem('sanctum_token');
            delete this.api.defaults.headers.common['Authorization'];
          } catch {
            // ignore errors while clearing token
          }
        }
        return Promise.reject(error);
      }
    );
  }

  private setAuthHeader() {
    if (this.token) {
      this.api.defaults.headers.common['Authorization'] = `Bearer ${this.token}`;
    }
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    try {
      const response = await this.api.post('/login', { email, password });
      if (response.data.data?.token) {
        this.token = response.data.data.token;
        if (this.token) {
          localStorage.setItem('sanctum_token', this.token);
        }
        this.setAuthHeader();
      }
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async register(userData: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    role: string;
  }): Promise<AuthResponse> {
    try {
      const response = await this.api.post('/register', userData);
      if (response.data.data?.token) {
        this.token = response.data.data.token;
        if (this.token) {
          localStorage.setItem('sanctum_token', this.token);
        }
        this.setAuthHeader();
      }
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async logout(): Promise<void> {
    try {
      await this.api.post('/logout');
    } finally {
      this.token = null;
      localStorage.removeItem('sanctum_token');
      delete this.api.defaults.headers.common['Authorization'];
    }
  }

  async getCurrentUser(): Promise<User> {
    const response = await this.api.get('/user');
    return response.data.data;
  }

  // Academic module endpoints
  async getClassesBySchool(schoolId: number) {
    const response = await this.api.get(`/classes/school/${schoolId}`);
    return response.data.data;
  }

  async getClassDetails(classId: number) {
    const response = await this.api.get(`/classes/${classId}`);
    return response.data.data;
  }

  async getAssessmentsByClass(classId: number) {
    const response = await this.api.get(`/assessments/class/${classId}`);
    return response.data.data;
  }

  async createAssessment(data: Record<string, unknown>) {
    const response = await this.api.post('/assessments', data);
    return response.data.data;
    
  }

  async updateAssessmentGrades(id: number, data: { grades: any }) {
    const response = await this.api.put(`/assessments/${id}/grades`, data);
    return response.data.data;
  }

  async getGradingStrategies(schoolId?: number) {
    const url = schoolId ? `/grading-strategies?school_id=${schoolId}` : '/grading-strategies';
    const response = await this.api.get(url);
    return response.data.data;
  }

  // AI Quiz module endpoints
  async generateQuiz(data: { class_id: number; file?: File }) {
    const formData = new FormData();
    formData.append('class_id', data.class_id.toString());
    if (data.file) {
      formData.append('pdf_file', data.file);
    }
    const response = await this.api.post('/ai/quiz/generate', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data.data;
  }

  async getQuizzes(classId?: number) {
    const url = classId ? `/quizzes?class_id=${classId}` : '/quizzes';
    const response = await this.api.get(url);
    return response.data.data;
  }

  async getQuiz(id: number) {
    const response = await this.api.get(`/quizzes/${id}`);
    return response.data.data;
  }

  async submitQuizResponse(data: QuizResponse) {
    const response = await this.api.post('/quizzes/submit', data);
    return response.data.data;
  }

  // Finance module endpoints
  async initiatePayment(data: { guardian_id: number; amount: number; phone?: string }) {
    const response = await this.api.post('/mpesa/initiate', data);
    return response.data.data;
  }

  async getPaymentTransactions(guardianId?: number) {
    const url = guardianId ? `/payments/guardian/${guardianId}` : '/payments';
    const response = await this.api.get(url);
    return response.data.data;
  }

  async getOutstandingFees(schoolId: number) {
    const response = await this.api.get(`/admin/school/${schoolId}/outstanding-fees`);
    return response.data.data;
  }

  // Attendance endpoints
  async markAttendance(data: { class_id: number; students: { id: number; status: string }[] }) {
    const response = await this.api.post('/attendance/mark', data);
    return response.data.data;
  }

  async getStudentAttendance(studentId: number) {
    const response = await this.api.get(`/attendance/student/${studentId}`);
    return response.data.data;
  }

  // Admin endpoints
  async getSchoolStats(schoolId: number) {
    const response = await this.api.get(`/admin/school/${schoolId}/stats`);
    return response.data.data;
  }

  async getSlowApiLogs() {
    const response = await this.api.get('/admin/api-logs/slow');
    return response.data.data;
  }

  async getSyncQueueStatus() {
    const response = await this.api.get('/admin/sync-queue/pending');
    return response.data.data;
  }

  async retrySyncItem(id: number) {
    const response = await this.api.post(`/admin/sync-queue/${id}/retry`);
    return response.data.data;
  }

  // Sync endpoints
  async syncOfflineChanges(data: Omit<SyncQueueItem, 'id' | 'created_at'>) {
    const response = await this.api.post('/sync/batch', data);
    return response.data.data;
  }

  private handleError(error: unknown): ApiError {
    if (axios.isAxiosError(error)) {
      if (error.response?.data) {
        return error.response.data as ApiError;
      }
      return {
        status: 'error',
        message: error.message || 'An error occurred',
      };
    }
    return {
      status: 'error',
      message: error instanceof Error ? error.message : 'An unexpected error occurred',
    };
  }

  isAuthenticated(): boolean {
    return !!this.token;
  }

  getToken(): string | null {
    return this.token;
  }
}

export default new ApiService();
