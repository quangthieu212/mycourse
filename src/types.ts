export type Track = "research" | "builder" | "both";
export type DayStatus = "todo" | "done" | "skipped";

export interface Step {
  /** 1..18 */
  no: number;
  name: string;
  track: Track;
  /** Các ý nhỏ từ bài viết gốc */
  topics: string[];
  /** 1..365 */
  dayStart: number;
  dayEnd: number;
  /** Ghi chú/cảnh báo hiển thị cho bước (ví dụ "Chỉ cần thành thạo 1–2 vector DB") */
  notes: string[];
}

export interface Day {
  /** 1..365 (thứ tự học, không phải ngày lịch) */
  dayNo: number;
  stepNo: number;
  title: string;
  /** Nội dung học */
  learn: string;
  /** Thực hành / đầu ra */
  practice: string;
  /** Mặc định 150 */
  estimatedMinutes: number;
  /** Nhãn dự án cho các ngày thuộc bước 18, ví dụ "Chatbot" */
  project?: string;
}

export interface Roadmap {
  version: 1;
  steps: Step[];
  days: Day[];
}

export interface DayProgress {
  status: DayStatus;
  completedAt?: string;
  note?: string;
}

export interface DayChecklist {
  learn: boolean;
  practice: boolean;
  output: boolean;
}

export type ChecklistKey = keyof DayChecklist;

export interface UserState {
  /** ISO date (YYYY-MM-DD); chuỗi rỗng = chưa onboarding (gợi ý mặc định 2027-01-01) */
  startDate: string;
  track: Track | "all";
  /** Thời lượng học dự kiến mỗi ngày (phút) */
  minutesPerDay: number;
  progress: Record<number, DayProgress>;
  checklist: Record<number, DayChecklist>;
  /** Số ngày đã dời lịch */
  shiftDays: number;
  hiddenSteps: number[];
  /** Giờ nhắc học "HH:MM" (24h); chuỗi rỗng = tắt. Việc gửi nhắc thuộc giai đoạn 2 (F11). */
  reminderTime: string;
}
