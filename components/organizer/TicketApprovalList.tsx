import React, { useState } from 'react';
import { Ticket, TicketStatus } from '../../types';
import { useAppContext } from '../../hooks/useAppContext';

const ProofViewerModal: React.FC<{ imageUrl: string; onClose: () => void }> = ({ imageUrl, onClose }) => {
    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[999] p-4 animate-fade-in"
            onClick={onClose}
        >
            <div className="relative" onClick={e => e.stopPropagation()}>
                <img src={imageUrl} alt="Payment Proof" className="max-w-full max-h-[90vh] rounded-lg shadow-2xl" />
                <button 
                    onClick={onClose} 
                    className="absolute -top-3 -right-3 bg-white text-slate-800 rounded-full w-8 h-8 flex items-center justify-center shadow-lg text-2xl font-bold hover:bg-slate-200 transition-colors"
                >
                    &times;
                </button>
            </div>
        </div>
    );
};


const TicketApprovalCard: React.FC<{ ticket: Ticket, onViewProof: (url: string) => void }> = ({ ticket, onViewProof }) => {
    const { events, manageTicketApproval } = useAppContext();
    const event = events.find(e => e.id === ticket.eventId);

    const handleApprove = () => manageTicketApproval(ticket.id, TicketStatus.Confirmed);
    const handleReject = () => manageTicketApproval(ticket.id, TicketStatus.Rejected);
    
    return (
        <div className="bg-white rounded-xl shadow-sm p-5 border border-slate-200">
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-grow">
                    <p className="text-sm text-slate-500">Event</p>
                    <p className="font-bold text-lg text-slate-900 mb-2">{event?.name}</p>
                    <p className="text-sm text-slate-500">Requested by</p>
                    <p className="font-semibold text-slate-800">{ticket.userName}</p>
                    <p className="text-xs text-slate-400 mt-1">{new Date(ticket.purchaseDate).toLocaleString()}</p>
                </div>

                <div className="flex flex-col sm:items-end justify-between gap-4 pt-4 sm:pt-0 border-t sm:border-t-0 sm:border-l border-slate-200 sm:pl-5">
                    <button 
                        onClick={() => onViewProof(ticket.paymentProof)}
                        className="w-full sm:w-auto px-4 py-2 text-sm font-semibold text-indigo-600 bg-indigo-100 rounded-lg hover:bg-indigo-200 transition-colors"
                    >
                        View Payment Proof
                    </button>
                    <div className="flex gap-3 w-full">
                        <button onClick={handleReject} className="flex-1 px-4 py-2 text-sm font-semibold text-white bg-red-500 rounded-lg hover:bg-red-600 transition-colors">Reject</button>
                        <button onClick={handleApprove} className="flex-1 px-4 py-2 text-sm font-semibold text-white bg-green-500 rounded-lg hover:bg-green-600 transition-colors">Approve</button>
                    </div>
                </div>
            </div>
        </div>
    );
};


const TicketApprovalList: React.FC<{ tickets: Ticket[] }> = ({ tickets }) => {
    const [viewingProof, setViewingProof] = useState<string | null>(null);

    if (tickets.length === 0) {
        return (
            <div className="text-center py-20 px-6 bg-white rounded-lg shadow-sm border border-slate-200">
                <h2 className="text-xl font-semibold text-slate-700">No pending approvals</h2>
                <p className="text-slate-500 mt-2">When users request tickets, you'll see them here.</p>
            </div>
        );
    }
    
    return (
        <>
            {viewingProof && <ProofViewerModal imageUrl={viewingProof} onClose={() => setViewingProof(null)} />}
            <div className="space-y-4">
                {tickets.map(ticket => (
                    <TicketApprovalCard key={ticket.id} ticket={ticket} onViewProof={setViewingProof} />
                ))}
            </div>
        </>
    );
};

export default TicketApprovalList;