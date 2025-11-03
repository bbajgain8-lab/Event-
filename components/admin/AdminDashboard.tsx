import React, { useState, useMemo } from 'react';
import { useAppContext } from '../../hooks/useAppContext';
import { Event, EventStatus } from '../../types';
import AdminSettings from './AdminSettings';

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

const WalletIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>;
const PercentageIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="5" x2="5" y2="19"></line><circle cx="6.5" cy="6.5" r="2.5"></circle><circle cx="17.5" cy="17.5" r="2.5"></circle></svg>;

const AdminStats: React.FC<{ events: Event[] }> = ({ events }) => {
    const { totalRevenue, totalCommission } = useMemo(() => {
        const soldEvents = events.filter(e => [EventStatus.Live, EventStatus.SoldOut, EventStatus.Archived].includes(e.status));
        const totalRevenue = soldEvents.reduce((acc, event) => {
            const ticketsSold = event.totalTickets - event.availableTickets;
            return acc + (ticketsSold * event.ticketPrice);
        }, 0);
        const totalCommission = totalRevenue * 0.05;
        return { totalRevenue, totalCommission };
    }, [events]);

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-gradient-to-br from-white to-slate-50 p-6 rounded-xl shadow-sm border border-slate-200 flex items-start justify-between">
                <div>
                    <h3 className="text-slate-500 text-sm font-medium">Total Platform Revenue</h3>
                    <p className="text-3xl font-bold text-slate-800 mt-1">Rs. {totalRevenue.toLocaleString('en-IN')}</p>
                </div>
                <div className="p-3 bg-indigo-100 rounded-full text-indigo-600">
                    <WalletIcon />
                </div>
            </div>
             <div className="bg-gradient-to-br from-white to-slate-50 p-6 rounded-xl shadow-sm border border-slate-200 flex items-start justify-between">
                <div>
                    <h3 className="text-slate-500 text-sm font-medium">Total Commission Earned (5%)</h3>
                    <p className="text-3xl font-bold text-green-600 mt-1">Rs. {totalCommission.toLocaleString('en-IN')}</p>
                </div>
                 <div className="p-3 bg-green-100 rounded-full text-green-600">
                    <PercentageIcon />
                </div>
            </div>
        </div>
    );
};


const EventRow: React.FC<{ event: Event }> = ({ event }) => {
    const { updateEventStatus, updateEvent } = useAppContext();
    const [isEditing, setIsEditing] = useState(false);
    const [name, setName] = useState(event.name);
    const [venue, setVenue] = useState(event.venue);

    const handleSave = () => {
        updateEvent(event.id, { name, venue });
        setIsEditing(false);
    }

    return (
        <tr className="border-b border-slate-200 hover:bg-slate-50">
            <td className="p-4">
                {isEditing ? (
                    <input value={name} onChange={e => setName(e.target.value)} className="p-1 border rounded w-full" />
                ) : (
                    <p className="font-semibold text-slate-900">{event.name}</p>
                )}
                <p className="text-sm text-slate-500">{event.organizerName}</p>
            </td>
            <td className="p-4 hidden md:table-cell">
                 {isEditing ? (
                    <input value={venue} onChange={e => setVenue(e.target.value)} className="p-1 border rounded w-full" />
                ) : (
                    <p>{event.venue}</p>
                 )}
            </td>
            <td className="p-4 text-center"><StatusBadge status={event.status} /></td>
            <td className="p-4">
                <div className="flex items-center justify-center gap-2">
                    {isEditing ? (
                        <>
                        <button onClick={handleSave} className="px-3 py-1 text-sm text-white bg-green-500 rounded-md hover:bg-green-600">Save</button>
                        <button onClick={() => setIsEditing(false)} className="px-3 py-1 text-sm text-slate-700 bg-slate-200 rounded-md hover:bg-slate-300">Cancel</button>
                        </>
                    ) : (
                        <>
                        {event.status === EventStatus.Pending && (
                            <>
                                <button onClick={() => updateEventStatus(event.id, EventStatus.Live)} className="px-3 py-1 text-sm text-white bg-green-500 rounded-md hover:bg-green-600">Approve</button>
                                <button onClick={() => updateEventStatus(event.id, EventStatus.Rejected)} className="px-3 py-1 text-sm text-white bg-red-500 rounded-md hover:bg-red-600">Reject</button>
                            </>
                        )}
                        {(event.status === EventStatus.Live || event.status === EventStatus.Rejected) && (
                             <button onClick={() => setIsEditing(true)} className="px-3 py-1 text-sm text-white bg-blue-500 rounded-md hover:bg-blue-600">Edit</button>
                        )}
                        </>
                    )}
                </div>
            </td>
        </tr>
    );
};

const EventManagement: React.FC = () => {
    const { events } = useAppContext();
    const [activeTab, setActiveTab] = useState<EventStatus>(EventStatus.Pending);
    const TABS: EventStatus[] = [EventStatus.Pending, EventStatus.Live, EventStatus.Rejected, EventStatus.Archived, EventStatus.SoldOut];
    const filteredEvents = events.filter(event => event.status === activeTab);

    return (
         <>
            <div className="border-b border-slate-200 mb-4">
                <nav className="-mb-px flex space-x-6 overflow-x-auto" aria-label="Tabs">
                {TABS.map(tab => (
                    <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`${
                        activeTab === tab
                        ? 'border-indigo-500 text-indigo-600'
                        : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                    } whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors`}
                    >
                    {tab} <span className="ml-1 px-2 py-0.5 rounded-full text-xs bg-slate-200 text-slate-600">{events.filter(e => e.status === tab).length}</span>
                    </button>
                ))}
                </nav>
            </div>

            <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-slate-200">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-slate-600">
                        <thead className="text-xs text-slate-700 uppercase bg-slate-100">
                            <tr>
                                <th scope="col" className="p-4">Event / Organizer</th>
                                <th scope="col" className="p-4 hidden md:table-cell">Venue</th>
                                <th scope="col" className="p-4 text-center">Status</th>
                                <th scope="col" className="p-4 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredEvents.length > 0 ? (
                                filteredEvents.map(event => <EventRow key={event.id} event={event} />)
                            ) : (
                                <tr>
                                    <td colSpan={4} className="text-center p-12 text-slate-500">
                                        No events found in this category.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
         </>
    );
}

const AdminDashboard: React.FC = () => {
  const { events } = useAppContext();
  const [activeTab, setActiveTab] = useState<'overview' | 'settings'>('overview');

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-4xl font-extrabold mb-8 text-slate-900">Admin Dashboard</h1>
      
       <div className="border-b border-slate-200 mb-6">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
            <button onClick={() => setActiveTab('overview')} className={`${activeTab === 'overview' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors`}>
                Overview & Events
            </button>
             <button onClick={() => setActiveTab('settings')} className={`${activeTab === 'settings' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors`}>
                Platform Settings
            </button>
        </nav>
      </div>

      {activeTab === 'overview' && (
        <>
            <AdminStats events={events} />
            <EventManagement />
        </>
      )}

      {activeTab === 'settings' && (
        <AdminSettings />
      )}

    </div>
  );
};

export default AdminDashboard;