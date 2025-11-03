import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GoogleGenAI } from "@google/genai";
import { useAppContext } from '../../hooks/useAppContext';
import { PaymentMethod } from '../../types';

const SparklesIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3L9.27 9.27L3 12l6.27 2.73L12 21l2.73-6.27L21 12l-6.27-2.73L12 3z"/><path d="M5 3v4"/><path d="M19 3v4"/><path d="M3 17h4"/><path d="M17 17h4"/></svg>;

const CreateEventForm: React.FC = () => {
  const { addEvent } = useAppContext();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    startDateTime: '',
    endDateTime: '',
    venue: '',
    bannerImage: '',
    ticketPrice: '',
    totalTickets: '',
    paymentMethod: PaymentMethod.ESewa,
    accountId: '',
  });
  const [error, setError] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiKeywords, setAiKeywords] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, bannerImage: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateDescription = async () => {
    if (!formData.name) {
      setError("Please enter an event name first to generate a description.");
      return;
    }
    setError('');
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const prompt = `Write a compelling and professional event description for an event named "${formData.name}". Use the following keywords to guide the description: "${aiKeywords}". The description should be exciting, informative, and encourage people to attend. Keep it under 150 words.`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      setFormData({ ...formData, description: response.text });
    } catch (err) {
      console.error("AI generation failed:", err);
      setError("Failed to generate description. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (new Date(formData.endDateTime) <= new Date(formData.startDateTime)) {
      setError('End date must be after the start date.');
      return;
    }
    setError('');

    addEvent({
      name: formData.name,
      description: formData.description,
      startDateTime: formData.startDateTime,
      endDateTime: formData.endDateTime,
      venue: formData.venue,
      bannerImage: formData.bannerImage,
      ticketPrice: parseFloat(formData.ticketPrice),
      totalTickets: parseInt(formData.totalTickets, 10),
      paymentDetails: {
        method: formData.paymentMethod,
        accountId: formData.accountId,
      },
    });

    navigate('/');
  };

  return (
    <div className="max-w-3xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-slate-200">
      <h1 className="text-3xl font-bold mb-8 text-slate-900">Create a New Event</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && <p className="text-red-500 text-sm bg-red-50 p-3 rounded-md border border-red-200">{error}</p>}
        
        {/* Event Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <label className="block text-sm font-medium text-slate-700">Event Name</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
            </div>
             <div>
                <label className="block text-sm font-medium text-slate-700">Venue / Location</label>
                <input type="text" name="venue" onChange={handleChange} required className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
            </div>
             <div>
                <label className="block text-sm font-medium text-slate-700">Start Date & Time</label>
                <input type="datetime-local" name="startDateTime" onChange={handleChange} required className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
            </div>
             <div>
                <label className="block text-sm font-medium text-slate-700">End Date & Time</label>
                <input type="datetime-local" name="endDateTime" onChange={handleChange} required className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
            </div>
        </div>

        <div>
            <label className="block text-sm font-medium text-slate-700">Description</label>
            <textarea name="description" value={formData.description} rows={5} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
             <div className="mt-2 p-3 bg-slate-50 rounded-md border">
                 <label className="block text-xs font-medium text-slate-600 mb-1">Keywords for AI (optional)</label>
                 <div className="flex gap-2">
                    <input type="text" value={aiKeywords} onChange={e => setAiKeywords(e.target.value)} placeholder="e.g., live music, food stalls, family friendly" className="block w-full px-2 py-1 text-sm bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
                    <button type="button" onClick={handleGenerateDescription} disabled={isGenerating} className="flex items-center gap-1.5 px-3 py-1 text-sm font-semibold text-white bg-indigo-500 rounded-md hover:bg-indigo-600 disabled:bg-indigo-300 transition-colors">
                        <SparklesIcon />
                        {isGenerating ? 'Generating...' : 'Generate with AI'}
                    </button>
                 </div>
            </div>
        </div>
        
        {/* Ticketing Details */}
        <div className="p-4 bg-indigo-50 border-l-4 border-indigo-400 rounded-r-md">
             <p className="text-sm text-indigo-800">Note: A 5% platform fee will be deducted from all ticket sales revenue.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <label className="block text-sm font-medium text-slate-700">Ticket Price (Rs.)</label>
                <input type="number" name="ticketPrice" min="0" step="0.01" onChange={handleChange} required className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700">Total Tickets Available</label>
                <input type="number" name="totalTickets" min="1" onChange={handleChange} required className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
            </div>
        </div>
        
        {/* Payment Details */}
         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <label className="block text-sm font-medium text-slate-700">Payment Method</label>
                <select name="paymentMethod" onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500">
                    <option value={PaymentMethod.ESewa}>eSewa</option>
                    <option value={PaymentMethod.Khalti}>Khalti</option>
                </select>
            </div>
             <div>
                <label className="block text-sm font-medium text-slate-700">Account Number/ID</label>
                <input type="text" name="accountId" onChange={handleChange} required className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
            </div>
        </div>

        {/* Banner Image */}
        <div>
            <label className="block text-sm font-medium text-slate-700">Event Banner</label>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-300 border-dashed rounded-md">
                <div className="space-y-1 text-center">
                    {formData.bannerImage ? (
                        <img src={formData.bannerImage} alt="Banner Preview" className="mx-auto h-32 w-auto object-contain rounded-md" />
                    ) : (
                       <svg className="mx-auto h-12 w-12 text-slate-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path></svg>
                    )}
                    <div className="flex text-sm text-slate-600">
                        <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500">
                            <span>Upload a file</span>
                            <input id="file-upload" name="bannerImage" type="file" accept="image/*" onChange={handleImageChange} required className="sr-only" />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs text-slate-500">PNG, JPG, GIF up to 10MB</p>
                </div>
            </div>
        </div>
        
        {/* Actions */}
        <div className="flex justify-end gap-4 pt-4 border-t border-slate-200">
            <button type="button" onClick={() => navigate(-1)} className="py-2 px-4 text-sm font-medium text-slate-700 bg-slate-100 rounded-md hover:bg-slate-200">Cancel</button>
            <button type="submit" className="py-2 px-4 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">Submit for Approval</button>
        </div>
      </form>
    </div>
  );
};

export default CreateEventForm;