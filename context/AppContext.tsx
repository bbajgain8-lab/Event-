import React, { createContext, useState, useEffect, ReactNode, useCallback, useMemo } from 'react';
import { User, Event, Ticket, UserRole, EventStatus, TicketStatus, PaymentDetails } from '../types';
import { MOCK_EVENTS, MOCK_USERS } from '../constants';

// Helper functions for localStorage
const getFromStorage = <T,>(key: string, defaultValue: T): T => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error(`Error reading from localStorage key “${key}”:`, error);
      return defaultValue;
    }
};

const setToStorage = <T,>(key: string, value: T) => {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error(`Error writing to localStorage key “${key}”:`, error);
    }
};


interface AppContextType {
  currentUser: User | null;
  events: Event[];
  tickets: Ticket[];
  adminPaymentDetails: PaymentDetails | null;
  login: (credentials: { email?: string; password?: string }) => 'SUCCESS' | 'INVALID';
  signup: (userData: Omit<User, 'id'>) => 'SUCCESS' | 'EXISTS';
  logout: () => void;
  addEvent: (event: Omit<Event, 'id' | 'organizerId' | 'organizerName' | 'status' | 'availableTickets'>) => void;
  updateEventStatus: (eventId: string, status: EventStatus) => void;
  updateEvent: (eventId: string, updatedEvent: Partial<Event>) => void;
  updateUser: (userId: string, updatedData: Partial<User>) => void;
  requestTicketPurchase: (eventId: string, quantity: number, paymentProof: string) => boolean;
  manageTicketApproval: (ticketId: string, newStatus: TicketStatus.Confirmed | TicketStatus.Rejected) => void;
}

export const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => getFromStorage('currentUser', null));
  const [users, setUsers] = useState<User[]>(() => getFromStorage('users', MOCK_USERS));
  const [events, setEvents] = useState<Event[]>(() => getFromStorage('events', MOCK_EVENTS));
  const [tickets, setTickets] = useState<Ticket[]>(() => getFromStorage('tickets', []));

  useEffect(() => { setToStorage('currentUser', currentUser) }, [currentUser]);
  useEffect(() => { setToStorage('users', users) }, [users]);
  useEffect(() => { setToStorage('events', events) }, [events]);
  useEffect(() => { setToStorage('tickets', tickets) }, [tickets]);

  const adminPaymentDetails = useMemo(() => {
    const admin = users.find(u => u.role === UserRole.Admin);
    return admin?.paymentDetails || null;
  }, [users]);


  const archivePastEvents = useCallback(() => {
    setEvents(prevEvents =>
      prevEvents.map(event => {
        if (new Date(event.endDateTime) < new Date() && event.status !== EventStatus.Archived) {
          return { ...event, status: EventStatus.Archived };
        }
        return event;
      })
    );
  }, []);

  useEffect(() => {
    archivePastEvents();
    const interval = setInterval(archivePastEvents, 60 * 60 * 1000);
    return () => clearInterval(interval);
  }, [archivePastEvents]);


  const login = (credentials: { email?: string; password?: string }): 'SUCCESS' | 'INVALID' => {
    const foundUser = users.find(u => u.email === credentials.email && u.password === credentials.password);
    if(foundUser) {
        setCurrentUser(foundUser);
        return 'SUCCESS';
    }
    return 'INVALID';
  };

  const signup = (userData: Omit<User, 'id'>) : 'SUCCESS' | 'EXISTS' => {
    if (users.some(u => u.email === userData.email)) {
        return 'EXISTS';
    }
    const newUser = { ...userData, id: `user-${Date.now()}`};
    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
    return 'SUCCESS';
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const updateUser = (userId: string, updatedData: Partial<User>) => {
    setUsers(prev => prev.map(u => (u.id === userId ? { ...u, ...updatedData } : u)));
    if (currentUser?.id === userId) {
      setCurrentUser(prev => prev ? { ...prev, ...updatedData } : null);
    }
  };

  const addEvent = (eventData: Omit<Event, 'id' | 'organizerId' | 'organizerName' | 'status' | 'availableTickets'>) => {
    if (currentUser?.role !== UserRole.Organizer) return;

    const newEvent: Event = {
      ...eventData,
      id: `event-${Date.now()}`,
      organizerId: currentUser.id,
      organizerName: currentUser.name,
      status: EventStatus.Pending,
      availableTickets: eventData.totalTickets,
    };
    setEvents(prev => [...prev, newEvent]);
  };

  const updateEventStatus = (eventId: string, status: EventStatus) => {
    setEvents(prev => prev.map(e => (e.id === eventId ? { ...e, status } : e)));
  };

  const updateEvent = (eventId: string, updatedData: Partial<Event>) => {
    setEvents(prev => prev.map(e => (e.id === eventId ? { ...e, ...updatedData } : e)));
  };
  
  const requestTicketPurchase = (eventId: string, quantity: number, paymentProof: string): boolean => {
    if (!currentUser) return false;
    const event = events.find(e => e.id === eventId);
    if (!event) return false;

    for (let i = 0; i < quantity; i++) {
        const ticketId = `ticket-${Date.now()}-${i}`;
        const newTicket: Ticket = {
            id: ticketId,
            eventId,
            userId: currentUser.id,
            userName: currentUser.name,
            purchaseDate: new Date().toISOString(),
            qrCodeData: JSON.stringify({ ticketId, eventId, userId: currentUser.id }),
            status: TicketStatus.Pending,
            paymentProof,
        };
        setTickets(prev => [...prev, newTicket]);
    }
    return true;
  };

  const manageTicketApproval = (ticketId: string, newStatus: TicketStatus.Confirmed | TicketStatus.Rejected) => {
    const ticket = tickets.find(t => t.id === ticketId);
    if (!ticket) return;

    setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, status: newStatus } : t));

    if(newStatus === TicketStatus.Confirmed) {
      setEvents(prevEvents => prevEvents.map(e => {
        if(e.id === ticket.eventId) {
          const newAvailable = e.availableTickets - 1;
          return {
            ...e,
            availableTickets: newAvailable,
            status: newAvailable === 0 ? EventStatus.SoldOut : e.status
          }
        }
        return e;
      }));
    }
  };


  return (
    <AppContext.Provider
      value={{ 
        currentUser, events, tickets, adminPaymentDetails,
        login, signup, logout, 
        addEvent, updateEventStatus, updateEvent, updateUser,
        requestTicketPurchase, manageTicketApproval
      }}
    >
      {children}
    </AppContext.Provider>
  );
};