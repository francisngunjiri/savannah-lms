// Auth & User Types
export interface User {
  id: number;
  name: string;
  email: string;
  role: 'teacher' | 'guardian' | 'student' | 'admin';
  email_verified_at?: string;
  two_factor_confirmed_at?: string;
}

export interface AuthResponse {
  status: 'success' | 'error';
  message: string;
  data?: {
    user: User;
    token: string;
  };
}

export interface ApiError {
  status: 'error';
  message: string;
  errors?: Record<string, string[]>;
}

// School & Multi-tenancy
export interface School {
  id: number;
  name: string;
  curriculum_type: 'CBC' | 'IGCSE' | 'University';
  created_at: string;
  updated_at: string;
}

// Academic Module (ACAD-001)
export interface Competency {
  id: string;
  name: string;
}

export interface ClassModel {
  id: number;
  school_id: number;
  name: string;
  level: string;
  students?: Student[];
  created_at: string;
  updated_at: string;
}

export interface GradingStrategy {
  id: number;
  school_id: number;
  name: string;
  curriculum_type: 'CBC' | 'IGCSE' | 'University';
  config: {
    grading_scale?: string[];
    max_score?: number;
    pass_mark?: number;
    competencies?: Competency[];
  };
}

export interface Assessment {
  id: number;
  class_id: number;
  teacher_id: number;
  grading_strategy_id: number;
  title: string;
  subject: string;
  description?: string;
  grades: Record<number, string | number>; // student_id: grade
  gradingStrategy?: GradingStrategy;
  created_at: string;
  updated_at: string;
}

export interface StudentGrade {
  student_id: number;
  student_name: string;
  grade: string | number;
  percentage?: number;
  feedback?: string;
}

// AI Quiz Module (AI-001)
export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correct_answer: string;
  explanation?: string;
}

export interface Quiz {
  id: number;
  class_id: number;
  teacher_id: number;
  title: string;
  description?: string;
  questions: QuizQuestion[];
  total_questions: number;
  ai_generated: boolean;
  source_file_path?: string;
  created_at: string;
  updated_at: string;
}

export interface QuizResponse {
  quiz_id: number;
  student_id: number;
  answers: Record<string, string>; // question_id: selected_answer
  score: number;
  percentage: number;
  submitted_at: string;
}

// Finance Module (FIN-001)
export interface PaymentTransaction {
  id: number;
  guardian_id: number;
  amount: number;
  status: 'pending' | 'completed' | 'failed';
  transaction_id?: string;
  mpesa_ref?: string;
  callback_response?: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface OutstandingFees {
  student_id: number;
  student_name: string;
  current_balance: number;
  amount_due: number;
  due_date?: string;
}

// Attendance & Notifications
export interface AttendanceRecord {
  id: number;
  student_id: number;
  class_id: number;
  date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  guardian_notified: boolean;
  created_at: string;
}

// Offline Sync Module (CORE-002)
export interface SyncQueueItem {
  id: number;
  user_id: number;
  entity_type: string;
  entity_id: number;
  action: 'create' | 'update' | 'delete';
  payload: Record<string, unknown>;
  status: 'pending' | 'synced' | 'failed';
  sync_attempts: number;
  last_attempt_at?: string;
  created_at: string;
}

// API Logging & Monitoring
export interface ApiLog {
  id: number;
  user_id?: number;
  method: string;
  endpoint: string;
  status_code: number;
  response_time_ms: number;
  created_at: string;
}

// Guardian/Parent Type
export interface Guardian {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  students: Student[];
  created_at: string;
  updated_at: string;
}

// Student Type
export interface Student {
  id: number;
  guardian_id: number;
  school_id: number;
  class_id?: number;
  first_name: string;
  last_name: string;
  admission_number: string;
  current_fee_balance: number;
  created_at: string;
  updated_at: string;
}

// Dashboard Stats
export interface DashboardStats {
  total_students?: number;
  total_classes?: number;
  outstanding_fees_total?: number;
  average_performance?: number;
  attendance_rate?: number;
}

// Pagination
export interface PaginatedResponse<T> {
  status: 'success';
  data: T[];
  pagination: {
    total: number;
    per_page: number;
    current_page: number;
    last_page: number;
  };
}
