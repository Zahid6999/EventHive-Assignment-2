export interface EventType {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  created_at: Date;
  updated_at: Date;
  total_seats: number;
  price: number;
}
