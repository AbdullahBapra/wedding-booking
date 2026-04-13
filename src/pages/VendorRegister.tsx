// src/pages/vendor/VendorRegister.tsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Building, Phone, Link as LinkIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

 

const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function VendorRegister() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    business_name: '',
    business_type: '',
    description: '',
    address: '',
    city: '',
    state: '',
    phone: '',
    website: '',
    email: '', // include email in form
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    try {
      const response = await fetch(`${API}/api/vendors/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(form),
      });

      // Read server response
      const data = await response.json();

      if (!response.ok) {
        console.error('Server error:', data);
        alert(data.error || 'Failed to submit vendor profile.');
        return;
      }

      console.log('Registration successful:', data);
      alert('Vendor profile submitted for approval!');
      // Optionally, reset form
      setForm({
        business_name: '',
        business_type: '',
        description: '',
        address: '',
        city: '',
        state: '',
        phone: '',
        website: '',
        email: '',
      });
    } catch (err) {
      console.error('Error registering vendor:', err);
      alert('Network error. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 font-serif">
      <div className="max-w-3xl mx-auto px-4">
         <div>
        <button onClick={() => navigate('/vendor/dashboard')} className="ml-8 mb-4 text-lg text-black hover:underline">
          &larr; Back to Dashboard
        </button>
           </div>
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Create Your Vendor Profile</h1>
          <p className="text-gray-600 mb-8">Showcase your business to thousands of couples.</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">Business Name</label>
              <input
                name="business_name"
                value={form.business_name}
                onChange={handleChange}
                required
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Business Type</label>
              <select
                name="business_type"
                value={form.business_type}
                onChange={handleChange}
                required
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-rose-500"
              >
                <option value="">Select type</option>
                <option>Venue</option>
                <option>Photography</option>
                <option>Catering</option>
                <option>Transport</option>
                <option>Decoration</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea
                name="description"
                rows={4}
                value={form.description}
                onChange={handleChange}
                required
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Full Address</label>
              <input
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="123 Wedding Ave, Suite 5"
                required
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">City</label>
                <input name="city" value={form.city} onChange={handleChange} required className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-rose-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">State</label>
                <input name="state" value={form.state} onChange={handleChange} required className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-rose-500" />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700">
                  <Phone className="w-4 h-4 mr-2 text-gray-400" />
                  Phone
                </label>
                <input name="phone" value={form.phone} onChange={handleChange} required className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-rose-500" />
              </div>
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700">
                  <LinkIcon className="w-4 h-4 mr-2 text-gray-400" />
                  Website
                </label>
                <input name="website" value={form.website} onChange={handleChange} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-rose-500" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-rose-500" />
            </div>

            <button type="submit" className="w-full bg-rose-600 text-white py-3 rounded-md font-semibold hover:bg-rose-700 transition">
              <Building className="inline w-5 h-5 mr-2" />
              Submit for Approval
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
