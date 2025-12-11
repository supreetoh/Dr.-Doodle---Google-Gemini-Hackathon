export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  duration?: string;
  iconType: 'pill' | 'liquid' | 'injection' | 'other';
  notes?: string;
}

export interface ScheduleItem {
  time: string;
  action: string;
  details?: string;
}

export interface Task {
  action: string;
  details: string;
  priority: 'high' | 'medium' | 'low';
}

export interface VitalSign {
  label: string;
  value: string;
  unit: string;
  status: 'normal' | 'warning' | 'critical' | 'unknown';
}

export interface MedicalFacts {
  summary: string;
  symptoms: string[];
  medications: Medication[];
  dosage_plan: ScheduleItem[];
  instructions: string[];
  warnings: string[];
  follow_up: string;
  doctor_advice: string;
  dietary_advice?: string[];
  vital_signs?: VitalSign[];
  sources_detected: string[];
  language_detected: string;
}

export interface HealthPlanResponse {
  id?: string; // For history
  createdAt?: number; // Timestamp
  language: string;
  facts: MedicalFacts;
  tasks: Task[];
  red_flags_detected: boolean;
  disclaimer: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string | HealthPlanResponse;
  attachments?: { type: 'image' | 'audio'; url: string }[];
}

// New Types for Agent Actions
export type ActionType = 'appointment' | 'order' | 'reminder';

export interface AgentActionResult {
  type: ActionType;
  data: any;
  status: 'success' | 'pending' | 'failed';
  message?: string;
}

// Wallet / Management Types
export interface Appointment {
  id: string;
  specialty: string;
  date: string;
  reason: string;
  doctorName?: string;
}

export interface Order {
  id: string;
  items: string[];
  total: string;
  status: 'processing' | 'shipped' | 'delivered';
  date: string;
}

export interface Reminder {
  id: string;
  medication: string;
  time: string;
  frequency: string;
}

export interface DoctorContact {
  id: string;
  name: string;
  department: string;
  phone: string;
  email?: string;
  hospital?: string;
}

export interface WalletData {
  appointments: Appointment[];
  orders: Order[];
  reminders: Reminder[];
  contacts: DoctorContact[];
}