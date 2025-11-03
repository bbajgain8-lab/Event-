
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '../../hooks/useAppContext';
import { EventStatus } from '../../types';

const CalendarIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>;
const MapPinIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>;
const UsersIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
const TicketIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/></svg>;
const UploadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>;

const PurchaseTicketModal: React.FC<{
    event: any;
    onClose: () => void;
    onPurchaseSuccess: () => void;
}> = ({ event, onClose, onPurchaseSuccess }) => {
    const [quantity, setQuantity] = useState(1);
    const { requestTicketPurchase } = useAppContext();
    const [paymentProof, setPaymentProof] = useState('');
    const [error, setError] = useState('');

    const handleProofChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
            setPaymentProof(reader.result as string);
          };
          reader.readAsDataURL(file);
        }
      };

    const handleSubmit = () => {
        setError('');
        if (!paymentProof) {
            setError('Please upload a screenshot of your payment confirmation.');
            return;
        }
        const success = requestTicketPurchase(event.id, quantity, paymentProof);
        if(success) {
            onPurchaseSuccess();
        } else {
            setError('An error occurred. Please try again.');
        }
    };
    
    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 animate-fade-in">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
                <h2 className="text-2xl font-bold mb-4 text-slate-800">Buy Tickets for {event.name}</h2>
                {error && <p className="text-red-500 text-sm mb-4 bg-red-50 p-2 rounded-md">{error}</p>}
                
                <div className="mb-4">
                    <label className="block text-sm font-medium text-slate-700">Quantity</label>
                    <input type="number" value={quantity} onChange={e => setQuantity(Math.max(1, parseInt(e.target.value)))} min="1" max={event.availableTickets} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md" />
                </div>

                <div className="text-xl font-bold mb-4">
                    Total: Rs. {event.ticketPrice * quantity}
                </div>

                <div className="bg-slate-50 p-4 rounded-lg mb-4 border border-slate-200">
                    <h3 className="font-semibold mb-2 text-slate-800">1. Make Payment</h3>
                    <p className="text-sm text-slate-600">Please transfer the total amount to the following account and take a screenshot:</p>
                    <p className="font-mono bg-slate-200 text-slate-700 p-2 rounded mt-2 text-sm">{event.paymentDetails.method}: {event.paymentDetails.accountId}</p>
                </div>

                <div className="bg-slate-50 p-4 rounded-lg mb-6 border border-slate-200">
                     <h3 className="font-semibold mb-2 text-slate-800">2. Upload Proof</h3>
                     <label htmlFor="payment-proof-upload" className="w-full flex items-center justify-center gap-2 py-2 px-4 text-sm font-medium text-indigo-600 bg-indigo-100 rounded-lg hover:bg-indigo-200 cursor-pointer transition-colors">
                        <UploadIcon />
                        {paymentProof ? 'Proof Uploaded!' : 'Upload Screenshot'}
                     </label>
                     <input id="payment-proof-upload" type="file" accept="image/*" onChange={handleProofChange} className="sr-only" />
                </div>
                
                <div className="flex justify-end gap-4">
                    <button onClick={onClose} className="py-2 px-4 text-sm font-medium text-slate-700 bg-slate-100 rounded-md hover:bg-slate-200">Cancel</button>
                    <button onClick={handleSubmit} className="py-2 px-4 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">Submit for Confirmation</button>
                </div>
            </div>
        </div>
    );
};

const EventDetailsScreen: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { events } = useAppContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();
  
  const event = events.find(e => e.id === id);

  if (!event) {
    return <div className="text-center py-10">Event not found.</div>;
  }
  
  const isSoldOut = event.status === EventStatus.SoldOut;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-slate-200">
        <img src={event.bannerImage} alt={event.name} className="w-full h-64 lg:h-80 object-cover" />
        
        <div className="p-6 md:p-8">
          <h1 className="text-4xl lg:text-5xl font-extrabold mb-2 text-slate-900">{event.name}</h1>
          <p className="text-lg text-slate-600 mb-6">by {event.organizerName}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-8 mb-8 text-lg border-t border-b border-slate-200 py-6">
            <div className="flex items-center gap-4 text-slate-700">
                <div className="p-3 bg-indigo-50 rounded-full text-indigo-600"><CalendarIcon /></div>
                <div>
                    <p className="font-semibold">{new Date(event.startDateTime).toLocaleDateString(undefined, { dateStyle: 'full' })}</p>
                    <p className="text-sm text-slate-500">{new Date(event.startDateTime).toLocaleTimeString(undefined, { timeStyle: 'short' })} - {new Date(event.endDateTime).toLocaleTimeString(undefined, { timeStyle: 'short' })}</p>
                </div>
            </div>
            <div className="flex items-center gap-4 text-slate-700">
                 <div className="p-3 bg-indigo-50 rounded-full text-indigo-600"><MapPinIcon /></div>
                <div>
                    <p className="font-semibold">{event.venue}</p>
                </div>
            </div>
             <div className="flex items-center gap-4 text-slate-700">
                <div className="p-3 bg-indigo-50 rounded-full text-indigo-600"><UsersIcon /></div>
                <div>
                    <p className="font-semibold">{event.availableTickets} tickets left</p>
                </div>
            </div>
             <div className="flex items-center gap-4 text-slate-700">
                <div className="p-3 bg-indigo-50 rounded-full text-indigo-600"><TicketIcon /></div>
                <div>
                    <p className="font-semibold">Rs. {event.ticketPrice} / ticket</p>
                </div>
            </div>
          </div>
          
          <h2 className="text-2xl font-bold mb-3 text-slate-800">About this event</h2>
          <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{event.description}</p>
        </div>
      </div>
      
      <div className="sticky bottom-0 bg-white/80 backdrop-blur-md p-4 mt-6 shadow-top rounded-t-lg border-t border-slate-200">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
            <p className="font-bold text-2xl text-slate-800">Rs. {event.ticketPrice}<span className="text-base font-normal text-slate-500">/ticket</span></p>
            <button
                onClick={() => setIsModalOpen(true)}
                disabled={isSoldOut}
                className="py-3 px-8 text-lg font-semibold text-white bg-indigo-600 rounded-lg shadow-sm hover:bg-indigo-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all"
            >
                {isSoldOut ? 'Sold Out' : 'Buy Tickets'}
            </button>
        </div>
      </div>

      {isModalOpen && <PurchaseTicketModal event={event} onClose={() => setIsModalOpen(false)} onPurchaseSuccess={() => {
          setIsModalOpen(false);
          navigate('/my-tickets');
      }} />}
    </div>
  );
};

export default EventDetailsScreen;