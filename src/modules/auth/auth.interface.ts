export type Role = "attendee" | "organizer";

export interface CreateUser {
  name: string;
  email: string;
  password: string;
  role: Role;
}
