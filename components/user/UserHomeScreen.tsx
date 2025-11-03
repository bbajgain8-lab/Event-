import React from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../../hooks/useAppContext';
import { Event, EventStatus } from '../../types';

const CalendarIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>;
const MapPinIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>;

const EventCard: React.FC<{ event: Event }> = ({ event }) => {
    const isSoldOut = event.status === EventStatus.SoldOut;
    
    return (
        <Link to={`/event/${event.id}`} className="block bg-white rounded-xl shadow-sm overflow-hidden group transition-all duration-300 hover:shadow-xl hover:-translate-y-1 border border-slate-200">
            <div className="relative">
                <img src={event.bannerImage} alt={event.name} className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105" />
                {isSoldOut && (
                    <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
                        <span className="text-white text-2xl font-bold tracking-widest border-4 border-white px-4 py-2 rotate-[-12deg]">SOLD OUT</span>
                    </div>
                )}
                <div className="absolute bottom-0 left-0 bg-gradient-to-r from-indigo-600 to-purple-700 text-white px-4 py-1.5 rounded-tr-lg font-bold text-lg">
                    Rs. {event.ticketPrice}
                </div>
            </div>
            <div className="p-5">
                <h3 className="font-bold text-xl text-slate-900 mb-2 truncate group-hover:text-indigo-600">{event.name}</h3>
                <div className="flex items-center text-sm text-slate-600 mb-1 gap-2">
                    <CalendarIcon />
                    <span>{new Date(event.startDateTime).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                </div>
                <div className="flex items-center text-sm text-slate-600 gap-2">
                    <MapPinIcon />
                    <span className="truncate">{event.venue}</span>
                </div>
            </div>
        </Link>
    );
}

const UserHomeScreen: React.FC = () => {
  const { events } = useAppContext();
  const liveEvents = events.filter(e => e.status === EventStatus.Live || e.status === EventStatus.SoldOut);

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-4xl font-extrabold mb-8 text-slate-900">Upcoming Events</h1>
      {liveEvents.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {liveEvents.map(event => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 px-6 bg-white rounded-lg shadow-sm border border-slate-200">
            <h2 className="text-xl font-semibold text-slate-700">No Upcoming Events</h2>
            <p className="text-slate-500 mt-2">Check back later for more events!</p>
        </div>
      )}
    </div>
  );
};

export default UserHomeScreen;