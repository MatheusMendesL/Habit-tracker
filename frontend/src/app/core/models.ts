export interface ApiResponse<T> {
  status: 'success' | 'error';
  message?: string;
  error?: string;
  data: T;
}

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Habit {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  image_url?: string;
  created_at?: string;
}

export interface Routine {
  id: string;
  user_id: string;
  name: string;
  created_at?: string;
}

export interface HabitLog {
  habit_id: string;
  completed_at: string;
}

export interface RoutineLog {
  routine_id: string;
  completed_at: string;
}

export interface Stats {
  user_id: string;
  completed_habits: number;
  completed_routines: number;
  current_habit_streak: number;
  longest_habit_streak: number;
  current_routine_streak: number;
  longest_routine_streak: number;
}

export interface AuthPayload {
  user: User;
  accessToken: string;
  refreshToken: string;
}
