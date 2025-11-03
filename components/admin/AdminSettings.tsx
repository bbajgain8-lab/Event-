import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../hooks/useAppContext';
import { PaymentMethod, PaymentDetails } from '../../types';

const AdminSettings: React.FC = () => {
    const { currentUser, updateUser } = useAppContext();
    const [paymentDetails, setPaymentDetails] = useState<PaymentDetails>({
        method: PaymentMethod.ESewa,
        accountId: '',
    });
    const [isSaved, setIsSaved] = useState(false);

    useEffect(() => {
        if (currentUser?.paymentDetails) {
            setPaymentDetails(currentUser.paymentDetails);
        }
    }, [currentUser]);

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
        setIsSaved(false);
        setPaymentDetails(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (currentUser) {
            updateUser(currentUser.id, { paymentDetails });
            setIsSaved(true);
            setTimeout(() => setIsSaved(false), 3000);
        }
    };

    return (
        <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-2xl font-bold text-slate-900 mb-1">Commission Payment Details</h2>
            <p className="text-slate-600 mb-6">This information will be shown to event organizers to transfer the 5% platform commission.</p>
            
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-700">Payment Method</label>
                        <select 
                            name="method"
                            value={paymentDetails.method} 
                            onChange={handleChange} 
                            className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        >
                            <option value={PaymentMethod.ESewa}>eSewa</option>
                            <option value={PaymentMethod.Khalti}>Khalti</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700">Account Number / ID / QR Info</label>
                        <input 
                            type="text" 
                            name="accountId" 
                            value={paymentDetails.accountId}
                            onChange={handleChange} 
                            required 
                            className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" 
                        />
                    </div>
                </div>

                <div className="flex justify-end items-center gap-4 pt-4 border-t border-slate-200">
                    {isSaved && <p className="text-sm text-green-600 animate-fade-in">Details saved successfully!</p>}
                    <button 
                        type="submit" 
                        className="py-2 px-5 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700"
                    >
                        Save Details
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AdminSettings;
