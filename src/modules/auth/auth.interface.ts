export interface CreateUser {
  name: string;
  email: string;
  password: string;
  role?: "attendee" | "organizer";
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface LoginUser {
  email: string;
  password: string;
}
