import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Upload, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function CreateListing() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [vendor, setVendor] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    title: '',
    description: '',
    category_id: '',
    price_range: '',
    capacity: '',
    location: '',
    city: '',
    state: '',
    amenities: '',
    images: [] as File[],
    phones: [''] // 👈 multiple numbers supported
  });

  const [selectedType, setSelectedType] = useState('');
  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);

  // Fetch vendor profile first
  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    fetch(`${API}/api/vendors/profile`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setVendor(data.vendor))
      .catch(() => setVendor(null))
      .finally(() => setLoading(false));
  }, [token, navigate]);

  // Fetch categories when type changes
  useEffect(() => {
    fetch(`${API}/api/categories${selectedType ? `?type=${selectedType}` : ''}`)
      .then((res) => res.json())
      .then((data) => {
        setCategories(data.categories || []);
      })
      .catch(() => setCategories([]));
  }, [selectedType]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setForm({
        ...form,
        images: [...form.images, ...Array.from(e.target.files)].slice(0, 5),
      });
    }
  };

  const removeImage = (idx: number) =>
    setForm({ ...form, images: form.images.filter((_, i) => i !== idx) });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      alert('Please log in first');
      navigate('/login');
      return;
    }
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (key === 'images') {
        (value as File[]).forEach((file) => data.append('images', file));
      } else if (key === 'phones') {
        data.append('phones', JSON.stringify(value)); // 👈 array as JSON
      } else {
        data.append(key, value as string);
      }
    });

    const res = await fetch(`${API}/api/listings`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: data,
    });

    if (res.ok) {
      alert('Listing created!');
      navigate('/vendor/dashboard');
    } else {
      const errorText = await res.text();
      alert(`Error: ${errorText}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin h-16 w-16 border-4 border-rose-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  // No vendor profile
  if (!vendor) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <p className="text-lg text-gray-700 mb-4">You don’t have a vendor profile yet.</p>
        <button
          onClick={() => navigate('/vendor/register')}
          className="bg-rose-600 text-white px-6 py-3 rounded-md hover:bg-rose-700"
        >
          Create Vendor Profile
        </button>
      </div>
    );
  }

  // Vendor pending or rejected
  if (vendor.status === 'pending' || vendor.status === 'rejected') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          {vendor.status === 'pending'
            ? 'Your vendor profile is pending approval.'
            : 'Your vendor profile has been rejected.'}
        </h2>
        <p className="text-gray-600 mb-6">
          {vendor.status === 'pending'
            ? 'Please wait until an admin approves your profile before creating a listing.'
            : 'You cannot create a listing until your profile is approved.'}
        </p>
        <button
          onClick={() => navigate('/vendor/dashboard')}
          className="bg-rose-600 text-white px-6 py-3 rounded-md hover:bg-rose-700"
        >
          Go to Dashboard
        </button>
      </div>
    );
  }

  // Approved vendor → show form
  return (
    <div className="min-h-screen bg-gray-50 py-12 font-serif">
      <div className="max-w-3xl mx-auto px-4">
        <div>
          <button onClick={() => navigate('/vendor/dashboard')} className="ml-8 mb-4 text-lg text-black hover:underline">
            &larr; Back to Dashboard
          </button>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Create New Listing</h1>
          <p className="text-gray-600 mb-8">Fill in the details to showcase your space or service.</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Title</label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                required
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-rose-500"
              />
            </div>

            {/* Description */}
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

            {/* Type and Category */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">Type</label>
                <select
                  value={selectedType}
                  onChange={(e) => {
                    setSelectedType(e.target.value);
                    setForm({ ...form, category_id: '' });
                  }}
                  required
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-rose-500"
                >
                  <option value="">Select type</option>
                  <option value="venue">Venue</option>
                  <option value="service">Service</option>
                  <option value="transport">Transport</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Category</label>
                <select
                  name="category_id"
                  value={form.category_id}
                  onChange={handleChange}
                  required
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-rose-500"
                >
                  <option value="">Select category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Price */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Price Range</label>
              <input
                name="price_range"
                value={form.price_range}
                onChange={handleChange}
                placeholder="e.g. $1000 - $5000"
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-rose-500"
              />
            </div>

            {/* Capacity / Location */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">Capacity (Guests)</label>
                <input
                  name="capacity"
                  type="number"
                  value={form.capacity}
                  onChange={handleChange}
                  placeholder="e.g. 200"
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Location</label>
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  required
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-rose-500"
                />
              </div>
            </div>

            {/* City / State */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">City</label>
                <select
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  required
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-rose-500"
                >
                  <option value="">Select city</option>
                  <option value="Karachi">Karachi</option>
                  <option value="Lahore">Lahore</option>
                  <option value="Islamabad">Islamabad</option>
                  <option value="Rawalpindi">Rawalpindi</option>
                  <option value="Multan">Multan</option> 
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">State (optional)</label>
                <input
                  name="state"
                  value={form.state}
                  onChange={handleChange}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-rose-500"
                />
              </div>
            </div>

            {/* Phones */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Phone Numbers</label>
              {form.phones.map((phone, idx) => (
                <div key={idx} className="flex items-center gap-2 mt-2">
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => {
                      const newPhones = [...form.phones];
                      newPhones[idx] = e.target.value;
                      setForm({ ...form, phones: newPhones });
                    }}
                    placeholder={`e.g. +92 300 123456${idx}`}
                    required={idx === 0}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-rose-500"
                  />
                  {form.phones.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setForm({ ...form, phones: form.phones.filter((_, i) => i !== idx) })
                      }
                      className="text-red-500 hover:text-red-700"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => setForm({ ...form, phones: [...form.phones, ''] })}
                className="mt-2 text-rose-600 hover:underline"
              >
                + Add another phone
              </button>
            </div>

            {/* Amenities */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Amenities (comma-separated)
              </label>
              <input
                name="amenities"
                value={form.amenities}
                onChange={handleChange}
                placeholder="Parking, Wi-Fi, Catering"
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-rose-500"
              />
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Images (max 5)</label>
              <label className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md cursor-pointer hover:border-rose-500">
                <Upload className="w-6 h-6 text-gray-400 mr-2" />
                <span className="text-sm text-gray-600">Upload photos</span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImages}
                  className="sr-only"
                />
              </label>

              <div className="flex flex-wrap gap-2 mt-2">
                {form.images.map((img, idx) => (
                  <div key={idx} className="relative">
                    <img
                      src={URL.createObjectURL(img)}
                      alt={`upload-${idx}`}
                      className="w-24 h-24 rounded object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute -top-2 -right-2 bg-rose-600 text-white rounded-full p-1"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-rose-600 text-white py-3 rounded-md font-semibold hover:bg-rose-700 transition"
            >
              <Plus className="inline w-5 h-5 mr-2" />
              Publish Listing
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
