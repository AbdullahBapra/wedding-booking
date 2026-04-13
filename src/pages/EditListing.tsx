import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, X, Save } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useParams } from 'react-router-dom';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function EditListing() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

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
    existingImages: [] as string[],
  });

  const [selectedType, setSelectedType] = useState('');
  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);
  const [notAvailableDates, setNotAvailableDates] = useState<Date[]>([]);

  // ✅ Vendor check first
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

  // ✅ Fetch listing to edit
  useEffect(() => {
    if (!token) return;
    fetch(`${API}/api/listings/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setForm((prev) => ({
          ...prev,
          ...data.listing,
          existingImages: data.listing.images || [],
          images: [],
        }));
        setSelectedType(data.listing.type || '');
        if (data.listing.not_available_dates) {
          setNotAvailableDates(data.not_available_dates.map((d: string) => new Date(d)));
        }
      });
  }, [id, token]);

  // ✅ Fetch categories when type changes
  useEffect(() => {
    if (!selectedType) return;
    fetch(`${API}/api/categories?type=${selectedType}`)
      .then((res) => res.json())
      .then((data) => setCategories(data.categories || []))
      .catch(() => setCategories([]));
  }, [selectedType]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setForm({
        ...form,
        images: [...form.images, ...Array.from(e.target.files)].slice(0, 5),
      });
    }
  };

  const removeNewImage = (idx: number) =>
    setForm({ ...form, images: form.images.filter((_, i) => i !== idx) });

  const removeExistingImage = (url: string) =>
    setForm({ ...form, existingImages: form.existingImages.filter((img) => img !== url) });

  // ✅ Toggle unavailable dates
  const toggleDate = (date: Date) => {
    const dateStr = date.toDateString();
    if (notAvailableDates.some((d) => d.toDateString() === dateStr)) {
      setNotAvailableDates(notAvailableDates.filter((d) => d.toDateString() !== dateStr));
    } else {
      setNotAvailableDates([...notAvailableDates, date]);
    }
  };

  // ✅ Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (key === 'images') {
        (value as File[]).forEach((file) => data.append('images', file));
      } else if (key === 'existingImages') {
        data.append('existingImages', JSON.stringify(value));
      } else {
        data.append(key, value as string);
      }
    });
    data.append('not_available_dates', JSON.stringify(notAvailableDates.map((d) => d.toISOString())));

    const res = await fetch(`${API}/api/listings/${id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: data,
    });

    if (res.ok) {
      alert('Listing updated!');
      navigate('/vendor/dashboard');
    } else {
      alert(`Error: ${await res.text()}`);
    }
  };

  // ✅ Loading / vendor guards
  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!vendor) return <div className="p-10 text-center">You need a vendor profile first.</div>;
  if (vendor.status !== 'approved') return <div className="p-10 text-center">Your vendor profile isn’t approved yet.</div>;

  // ✅ Main UI
  return (
    <div className="min-h-screen bg-gray-50 py-12 font-serif">
      <div className="max-w-3xl mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Edit Listing</h1>
          <p className="text-gray-600 mb-8">Update your listing details and availability.</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Title</label>
              <input name="title" value={form.title} onChange={handleChange} required className="mt-1 w-full px-3 py-2 border rounded-md" />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea name="description" rows={4} value={form.description} onChange={handleChange} required className="mt-1 w-full px-3 py-2 border rounded-md" />
            </div>

            {/* Price Range */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Price Range</label>
              <input name="price_range" value={form.price_range} onChange={handleChange} className="mt-1 w-full px-3 py-2 border rounded-md" />
            </div>

            {/* Capacity */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Capacity</label>
              <input name="capacity" value={form.capacity} onChange={handleChange} className="mt-1 w-full px-3 py-2 border rounded-md" />
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Location</label>
              <input name="location" value={form.location} onChange={handleChange} className="mt-1 w-full px-3 py-2 border rounded-md" />
            </div>

            {/* City + State */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">City</label>
                <input name="city" value={form.city} onChange={handleChange} className="mt-1 w-full px-3 py-2 border rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">State</label>
                <input name="state" value={form.state} onChange={handleChange} className="mt-1 w-full px-3 py-2 border rounded-md" />
              </div>
            </div>

            {/* Amenities */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Amenities</label>
              <input name="amenities" value={form.amenities} onChange={handleChange} className="mt-1 w-full px-3 py-2 border rounded-md" />
            </div>

            {/* Type + Category */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">Type</label>
                <select value={selectedType} onChange={(e) => { setSelectedType(e.target.value); setForm({ ...form, category_id: '' }); }} required className="mt-1 w-full px-3 py-2 border rounded-md">
                  <option value="">Select type</option>
                  <option value="venue">Venue</option>
                  <option value="service">Service</option>
                  <option value="transport">Transport</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Category</label>
                <select name="category_id" value={form.category_id} onChange={handleChange} required className="mt-1 w-full px-3 py-2 border rounded-md">
                  <option value="">Select category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Availability */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Availability</label>
              <Calendar onClickDay={toggleDate} value={null} tileClassName={({ date }) =>
                notAvailableDates.some((d) => d.toDateString() === date.toDateString()) ? 'bg-red-600 text-white font-bold rounded' : ''} />
              <p className="text-sm text-gray-500 mt-2">Click on a date to mark it as Not Available (red).</p>
            </div>

            {/* Existing Images */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Existing Images</label>
              <div className="flex flex-wrap gap-2 mt-2">
                {form.existingImages.map((url, idx) => (
                  <div key={idx} className="relative">
                    <img src={url} alt="" className="w-24 h-24 rounded object-cover" />
                    <button type="button" onClick={() => removeExistingImage(url)} className="absolute -top-2 -right-2 bg-rose-600 text-white rounded-full p-1">
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* New Images */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Add New Images</label>
              <label className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-md cursor-pointer">
                <Upload className="w-6 h-6 text-gray-400 mr-2" />
                <span className="text-sm text-gray-600">Upload photos</span>
                <input type="file" multiple accept="image/*" onChange={handleImages} className="sr-only" />
              </label>
              <div className="flex flex-wrap gap-2 mt-2">
                {form.images.map((img, idx) => (
                  <div key={idx} className="relative">
                    <img src={URL.createObjectURL(img)} alt="" className="w-24 h-24 rounded object-cover" />
                    <button type="button" onClick={() => removeNewImage(idx)} className="absolute -top-2 -right-2 bg-rose-600 text-white rounded-full p-1">
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Save */}
            <button type="submit" className="w-full bg-rose-600 text-white py-3 rounded-md font-semibold hover:bg-rose-700 transition">
              <Save className="inline w-5 h-5 mr-2" />
              Save Changes
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}