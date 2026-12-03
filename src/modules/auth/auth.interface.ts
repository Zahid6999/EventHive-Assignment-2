export interface CreateUser {
  name: string;
  email: string;
  password: string;
  role?: "attendee" | "organizer";
}

export interface LoginUser {
  email: string;
  password: string;
}
