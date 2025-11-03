import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../hooks/useAppContext';
import { Event, EventStatus, TicketStatus } from '../../types';
import TicketApprovalList from './TicketApprovalList';


const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>;
const InfoIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>;

const StatusBadge: React.FC<{ status: EventStatus }> = ({ status }) => {
    const baseClasses = "px-2.5 py-1 text-xs font-semibold rounded-full";
    const statusMap = {
        [EventStatus.Pending]: "bg-yellow-100 text-yellow-800",
        [EventStatus.Live]: "bg-green-100 text-green-800",
        [EventStatus.Rejected]: "bg-red-100 text-red-800",
        [EventStatus.Archived]: "bg-slate-100 text-slate-800",
        [EventStatus.SoldOut]: "bg-purple-100 text-purple-800",
    };
    return <span className={`${baseClasses} ${statusMap[status]}`}>{status}</span>;
};

const OrganizerEventCard: React.FC<{ event: Event }> = ({ event }) => {
    const ticketsSold = event.totalTickets - event.availableTickets;
    const salesPercentage = event.totalTickets > 0 ? (ticketsSold / event.totalTickets) * 100 : 0;
    const grossRevenue = ticketsSold * event.ticketPrice;
    const platformFee = grossRevenue * 0.05;
    const netRevenue = grossRevenue - platformFee;

    return (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden transition-shadow hover:shadow-xl border border-slate-200">
            <img src={event.bannerImage} alt={event.name} className="w-full h-40 object-cover" />
            <div className="p-5">
                <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-lg text-slate-800">{event.name}</h3>
                    <StatusBadge status={event.status} />
                </div>
                <p className="text-sm text-slate-600 mb-4">{new Date(event.startDateTime).toLocaleString()}</p>
                
                <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                        <span className="text-slate-500">Tickets Sold</span>
                        <span className="font-semibold">{ticketsSold} / {event.totalTickets}</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 h-2 rounded-full" style={{ width: `${salesPercentage}%` }}></div>
                    </div>
                     <div className="mt-4 pt-4 border-t border-slate-200">
                        <div className="flex justify-between text-slate-700">
                            <span className="text-slate-500">Gross Revenue</span>
                            <span>Rs. {grossRevenue.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between text-red-600">
                            <span className="text-slate-500">Platform Fee (5%)</span>
                            <span>-Rs. {platformFee.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between font-bold text-green-600 mt-1">
                            <span>Net Revenue</span>
                            <span>Rs. {netRevenue.toLocaleString('en-IN')}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

const CommissionInfo: React.FC = () => {
    const { adminPaymentDetails } = useAppContext();

    if (!adminPaymentDetails) {
        return null;
    }

    return (
        <div className="bg-blue-50 border-l-4 border-blue-400 rounded-r-md p-4 mb-8 flex items-start gap-4">
            <div className="flex-shrink-0 text-blue-500 mt-1">
                <InfoIcon />
            </div>
            <div>
                <h3 className="font-bold text-blue-800">Platform Commission Payment</h3>
                <p className="text-sm text-blue-700 mt-1">
                    Please transfer the 5% platform fee from your gross revenue to the following account.
                </p>
                <div className="mt-2 bg-blue-100 border border-blue-200 rounded-md p-2 inline-block">
                    <span className="font-semibold text-sm">{adminPaymentDetails.method}:</span>
                    <span className="font-mono text-sm ml-2 text-blue-900">{adminPaymentDetails.accountId}</span>
                </div>
            </div>
        </div>
    );
};

const OrganizerDashboard: React.FC = () => {
  const { currentUser, events, tickets } = useAppContext();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'events' | 'approvals'>('events');

  const organizerEvents = events.filter(e => e.organizerId === currentUser?.id);
  const pendingApprovals = tickets.filter(ticket => {
      const event = events.find(e => e.id === ticket.eventId);
      return event?.organizerId === currentUser?.id && ticket.status === TicketStatus.Pending;
  });

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-8 gap-4">
        <h1 className="text-4xl font-extrabold text-slate-900">Organizer Dashboard</h1>
        {activeTab === 'events' && (
            <button
            onClick={() => navigate('/create-event')}
            className="flex items-center justify-center gap-2 py-2.5 px-5 text-base font-semibold text-white bg-indigo-600 rounded-lg shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all"
            >
            <PlusIcon />
            Create New Event
            </button>
        )}
      </div>

       <div className="border-b border-slate-200 mb-6">
        <nav className="-mb-px flex space-x-6" aria-label="Tabs">
            <button onClick={() => setActiveTab('events')} className={`${activeTab === 'events' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors`}>
                My Events
            </button>
            <button onClick={() => setActiveTab('approvals')} className={`${activeTab === 'approvals' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'} relative whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors`}>
                Ticket Approvals
                {pendingApprovals.length > 0 && <span className="absolute top-2 right-[-12px] ml-2 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center border-2 border-slate-50">{pendingApprovals.length}</span>}
            </button>
        </nav>
      </div>

      {activeTab === 'events' ? (
        <>
            <CommissionInfo />
            {organizerEvents.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {organizerEvents.map(event => (
                    <OrganizerEventCard key={event.id} event={event} />
                ))}
                </div>
            ) : (
                <div className="text-center py-20 px-6 bg-white rounded-lg shadow-sm border border-slate-200">
                    <h2 className="text-xl font-semibold text-slate-700">No events found</h2>
                    <p className="text-slate-500 mt-2">Get started by creating your first event!</p>
                </div>
            )}
        </>
      ) : (
        <TicketApprovalList tickets={pendingApprovals} />
      )}
    </div>
  );
};

export default OrganizerDashboard;