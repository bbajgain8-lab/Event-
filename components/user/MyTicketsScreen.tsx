
import React, { useMemo } from 'react';
import { useAppContext } from '../../hooks/useAppContext';
import { Ticket, TicketStatus } from '../../types';

const QrCodePlaceholder = ({ data }: { data: string }) => (
    <div className="p-2 bg-white rounded-md aspect-square">
        <svg viewBox="0 0 256 256" className="w-full h-full">
            <rect width="256" height="256" fill="#ffffff" />
            <text x="128" y="128" fontFamily="monospace" fontSize="12" textAnchor="middle" dy=".3em">{`TID:${data.split('-')[1]}`}</text>
            <rect x="32" y="32" width="192" height="192" fill="none" stroke="#000000" strokeWidth="8" />
            <rect x="52" y="52" width="40" height="40" fill="#000000" />
            <rect x="164" y="52" width="40" height="40" fill="#000000" />
            <rect x="52" y="164" width="40" height="40" fill="#000000" />
        </svg>
    </div>
);

const AlertIcon = ({ className }: {className: string}) => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
const ClockIcon = ({ className }: {className: string}) => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>

const TicketCard: React.FC<{ ticket: Ticket }> = ({ ticket }) => {
    const { events } = useAppContext();
    const event = events.find(e => e.id === ticket.eventId);

    if (!event) return null;

    const getStatusInfo = () => {
        switch (ticket.status) {
            case TicketStatus.Pending:
                return {
                    borderColor: 'border-yellow-400',
                    bgColor: 'bg-yellow-50',
                    icon: <ClockIcon className="text-yellow-500" />,
                    message: 'Awaiting organizer confirmation.'
                };
            case TicketStatus.Rejected:
                return {
                    borderColor: 'border-red-400',
                    bgColor: 'bg-red-50',
                    icon: <AlertIcon className="text-red-500" />,
                    message: 'This purchase was rejected. Please contact the organizer.'
                };
            default:
                return { borderColor: 'border-green-400', bgColor: '', icon: null, message: '' };
        }
    };

    const statusInfo = getStatusInfo();

    return (
        <div className={`bg-white rounded-xl shadow-sm overflow-hidden flex flex-col sm:flex-row border ${statusInfo.borderColor}`}>
            <div className="p-6 flex-grow">
                <p className="text-sm text-indigo-600 font-semibold">{new Date(event.startDateTime).toLocaleDateString(undefined, { dateStyle: 'full' })}</p>
                <h3 className="text-2xl font-bold mt-1 text-slate-900">{event.name}</h3>
                <p className="text-slate-600 mt-1">{event.venue}</p>

                {ticket.status === TicketStatus.Confirmed ? (
                    <div className="mt-4 pt-4 border-t border-dashed border-slate-300">
                        <p className="text-xs text-slate-500">Ticket ID</p>
                        <p className="font-mono text-sm text-slate-700">{ticket.id}</p>
                    </div>
                ) : (
                    <div className={`mt-4 p-3 rounded-md flex items-center gap-3 ${statusInfo.bgColor}`}>
                       {statusInfo.icon}
                       <p className="text-sm font-semibold text-slate-700">{statusInfo.message}</p>
                    </div>
                )}
            </div>
            {ticket.status === TicketStatus.Confirmed && (
                <div className="bg-slate-50 p-4 flex items-center justify-center sm:w-44 border-t sm:border-t-0 sm:border-l border-dashed border-slate-300">
                    <div className="w-32 h-32">
                        <QrCodePlaceholder data={ticket.id} />
                    </div>
                </div>
            )}
        </div>
    );
};


const MyTicketsScreen: React.FC = () => {
    const { tickets, currentUser } = useAppContext();
    
    const myTickets = useMemo(() => {
        return tickets.filter(t => t.userId === currentUser?.id)
    }, [tickets, currentUser]);

    const pendingTickets = myTickets.filter(t => t.status === TicketStatus.Pending);
    const confirmedTickets = myTickets.filter(t => t.status === TicketStatus.Confirmed);
    const rejectedTickets = myTickets.filter(t => t.status === TicketStatus.Rejected);

    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-extrabold mb-8 text-slate-900">My Tickets</h1>

            {myTickets.length > 0 ? (
                <div className="space-y-10">
                    {confirmedTickets.length > 0 && (
                        <section>
                            <h2 className="text-2xl font-bold mb-4 text-slate-800">Confirmed Tickets</h2>
                            <div className="space-y-6">
                                {confirmedTickets.map(ticket => <TicketCard key={ticket.id} ticket={ticket} />)}
                            </div>
                        </section>
                    )}
                    {pendingTickets.length > 0 && (
                         <section>
                            <h2 className="text-2xl font-bold mb-4 text-slate-800">Pending Confirmation</h2>
                            <div className="space-y-6">
                                {pendingTickets.map(ticket => <TicketCard key={ticket.id} ticket={ticket} />)}
                            </div>
                        </section>
                    )}
                     {rejectedTickets.length > 0 && (
                         <section>
                            <h2 className="text-2xl font-bold mb-4 text-slate-800">Rejected Tickets</h2>
                            <div className="space-y-6">
                                {rejectedTickets.map(ticket => <TicketCard key={ticket.id} ticket={ticket} />)}
                            </div>
                        </section>
                    )}
                </div>
            ) : (
                <div className="text-center py-20 px-6 bg-white rounded-lg shadow-sm border border-slate-200">
                    <h2 className="text-xl font-semibold text-slate-700">You have no tickets yet</h2>
                    <p className="text-slate-500 mt-2">Browse events and purchase tickets to see them here.</p>
                </div>
            )}
        </div>
    );
};

export default MyTicketsScreen;