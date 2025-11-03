
// Fix: Removed self-import of 'PaymentDetails' which caused a conflict with the local declaration.
export enum UserRole {
  Admin = 'ADMIN',
  Organizer = 'ORGANIZER',
  User = 'USER',
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  password?: string;
  paymentDetails?: PaymentDetails;
}

export enum EventStatus {
  Pending = 'PENDING',
  Live = 'LIVE',
  Rejected = 'REJECTED',
  Archived = 'ARCHIVED',
  SoldOut = 'SOLD_OUT'
}

export enum PaymentMethod {
  ESewa = 'eSewa',
  Khalti = 'Khalti',
}

export interface PaymentDetails {
  method: PaymentMethod;
  accountId: string;
}

export interface Event {
  id: string;
  organizerId: string;
  organizerName: string;
  name: string;
  description: string;
  startDateTime: string;
  endDateTime: string;
  venue: string;
  bannerImage: string; // base64 string
  ticketPrice: number;
  totalTickets: number;
  availableTickets: number;
  status: EventStatus;
  paymentDetails: PaymentDetails;
}

export enum TicketStatus {
  Pending = 'PENDING',
  Confirmed = 'CONFIRMED',
  Rejected = 'REJECTED',
}

export interface Ticket {
  id: string;
  eventId: string;
  userId: string;
  userName: string;
  purchaseDate: string;
  qrCodeData: string;
  status: TicketStatus;
  paymentProof: string; // base64 string
}