// src/pages/VendorDashboard.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PlusCircle,
  Edit,
  Trash2,
  Eye,
  Star,
  MessageCircle,
  BarChart3,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';

type Listing = {
  id: number;
  title: string;
  category_name: string;
  images: string[] | string;
  avg_rating: string;
  review_count: string;
};

type Inquiry = {
  id: number;
  listing_title: string;
  user_name: string;
  user_email: string;
  user_phone?: string;
  message: string;
  status: 'pending' | 'contacted' | 'completed';
  event_date?: string;
  guest_count?: string;
  created_at: string;
};

type Stats = {
  total_listings: number; 
  total_inquiries: number;
  total_reviews: number;
  avg_rating: string;
};

export default function VendorDashboard() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'listings' | 'inquiries' | 'profile'>(
    'overview'
  );

  const [vendor, setVendor] = useState<any>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);

  /* ---------- Fetch Everything ---------- */
  useEffect(() => {
    if (!user || !token) {
      navigate('/login');
      return;
    }

    Promise.all([
      fetch(`${API}/api/vendors/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
      fetch(`${API}/api/vendors/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
      fetch(`${API}/api/listings/vendor/my-listings`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
      fetch(`${API}/api/inquiries/vendor/inquiries`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
    ])
      .then(async ([vRes, sRes, lRes, iRes]) => {
        if (vRes.ok) setVendor((await vRes.json()).vendor);
        if (sRes.ok) setStats((await sRes.json()).stats);
        if (lRes.ok) {
          const data = (await lRes.json()).listings || [];
          const fixedListings = data.map((l: Listing) => ({
            ...l,
            images: Array.isArray(l.images)
              ? l.images
              : l.images
              ? (l.images as string).split(',').map((img) => img.trim())
              : [],
          }));
          setListings(fixedListings);
        }
        if (iRes.ok) setInquiries((await iRes.json()).inquiries);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [user, token, navigate]);

  /* ---------- Handlers ---------- */
  const deleteListing = async (id: number) => {
    if (!confirm('Delete this listing?')) return;
    await fetch(`${API}/api/listings/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    setListings((prev) => prev.filter((l) => l.id !== id));
  };

  const updateInquiryStatus = async (id: number, status: Inquiry['status']) => {
    await fetch(`${API}/api/inquiries/${id}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    setInquiries((prev) =>
      prev.map((i) => (i.id === id ? { ...i, status } : i))
    );
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-rose-600"></div>
      </div>
    );

  /* ---------- Render ---------- */
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900">Vendor Dashboard</h1>
        <p className="text-gray-600 mt-1 mb-8">Manage your listings and inquiries</p>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'overview', label: 'Overview', icon: BarChart3  },
              { id: 'listings', label: 'Listings', icon: Eye },
              { id: 'inquiries', label: 'Inquiries', icon: MessageCircle },
              { id: 'profile', label: 'Profile', icon: Edit },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-2 px-1 border-b-2 text-sm font-medium flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'border-rose-500 text-rose-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <tab.icon className="w-4 h-4 text-rose" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <StatCard icon={Eye} value={stats?.total_listings || 0} label="Total Listings" />
              <StatCard icon={MessageCircle} value={stats?.total_inquiries || 0} label="Inquiries" />
              <StatCard icon={Star} value={stats?.total_reviews || 0} label="Reviews" />
              <StatCard
                icon={BarChart3}
                value={stats?.avg_rating ? parseFloat(stats.avg_rating).toFixed(1) : 'N/A'}
                label="Avg Rating"
              />
            </div>

            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b">
                <h3 className="text-lg font-medium">Recent Inquiries</h3>
              </div>
              <div className="p-6">
                {inquiries.length ? (
                  inquiries.slice(0, 5).map((inq) => (
                    <div key={inq.id} className="mb-4 border rounded p-4">
                      <div className="flex justify-between">
                        <div>
                          <p className="font-semibold">{inq.listing_title}</p>
                          <p className="text-sm text-gray-600">
                              {inq.guest_name} &mdash; {inq.guest_email}
                          </p> 
                        </div>
                        <span
                          className={`px-2 py-1 text-xs rounded-full font-medium ${
                            inq.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-800'
                              : inq.status === 'contacted'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-green-100 text-green-800'
                          }`}
                        >
                          {inq.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 mt-2">{inq.message}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500">No inquiries yet</p>
                )}
              </div>
            </div>
          </>
        )}

        {/* LISTINGS */}
        {activeTab === 'listings' && (
          <>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">My Listings</h2>
              <button
                onClick={() => navigate('/vendor/create-listing')}
                className="bg-rose-600 text-white px-4 py-2 rounded-md flex items-center space-x-2 hover:bg-rose-700"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Add New</span>
              </button>
            </div>

            {listings.length ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {listings.map((l) => (
                  <div key={l.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                    <img
                      src={
                        l.images?.[0]
                          ? `${API}/${l.images[0].replace(/^\//, '')}`
                          : '/placeholder.jpg'
                      }
                      alt={l.title}
                      className="w-full h-48 object-cover"
                    />
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 truncate">{l.title}</h3>
                      <p className="text-sm text-gray-600 mb-1">{l.category_name}</p>
                      <div className="flex items-center text-sm">
                        <Star className="w-4 h-4 text-yellow-400 fill-current mr-1" />
                        {l.avg_rating}
                        <span className="text-gray-500 ml-1">({l.review_count})</span>
                      </div>

                      <div className="flex items-center space-x-2 mt-3">
                        <button
                          onClick={() => navigate(`/listing/${l.id}`)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => navigate(`/vendor/edit-listing/${l.id}`)}
                          className="text-green-600 hover:text-green-800"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteListing(l.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-500 mb-4">No listings yet</p>
                <button
                  onClick={() => navigate('/vendor/create-listing')}
                  className="bg-rose-600 text-white px-6 py-3 rounded-md hover:bg-rose-700"
                >
                  Create Your First Listing
                </button>
              </div>
            )}
          </>
        )}

        {/* INQUIRIES */}
        {activeTab === 'inquiries' && (
          <>
            <h2 className="text-xl font-semibold mb-6">All Inquiries</h2>
            {inquiries.length ? (
              <div className="space-y-4">
                {inquiries.map((inq) => (
                  <div key={inq.id} className="bg-white rounded-lg shadow p-4">
                    <div className="flex justify-between mb-2">
                      <div>
                        <p className="font-semibold">{inq.listing_title}</p>
                        <p className="text-sm text-gray-600">
                          {inq.guest_name} &mdash; {inq.guest_email}
                        </p>
                      </div>
                      <select
                        value={inq.status}
                        onChange={(e) =>
                          updateInquiryStatus(inq.id, e.target.value as Inquiry['status'])
                        }
                        className="px-3 py-1 border rounded text-sm"
                      >
                        <option value="pending">Pending</option>
                        <option value="contacted">Contacted</option>
                        <option value="completed">Completed</option>
                      </select>
                    </div>
                    <p className="text-sm text-gray-700 mb-2">{inq.message}</p>
                    <div className="text-sm text-gray-500">
                      {inq.event_date && `Event: ${inq.event_date} | `}
                      Guests: {inq.guest_count || '—'} |{' '}
                      {new Date(inq.created_at).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-10">No inquiries yet</p>
            )}
          </>
        )}

        {/* PROFILE */}
        {activeTab === 'profile' && (
          <div className="max-w-2xl">
            <h2 className="text-xl font-semibold mb-6">Vendor Profile</h2>
            {vendor ? (
              <div className="bg-white rounded-lg shadow p-6 space-y-4">
                <ProfileRow label="Business Name" value={vendor.business_name} />
                <ProfileRow label="Type" value={vendor.business_type} />
                <ProfileRow label="Description" value={vendor.description} />
                <ProfileRow label="Address" value={vendor.address} />
                <div className="grid md:grid-cols-2 gap-4">
                  <ProfileRow label="City" value={vendor.city} />
                  <ProfileRow label="State" value={vendor.state} />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <ProfileRow label="Phone" value={vendor.phone} />
                  <ProfileRow label="Email" value={vendor.email} />
                </div>
                <ProfileRow label="Website" value={vendor.website} />
                <div>
                  <span
                    className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      vendor.status === 'approved'
                        ? 'bg-green-100 text-green-800'
                        : vendor.status === 'pending'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {vendor.status}
                  </span>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow p-6 text-center">
                <p className="text-gray-500 mb-4">No vendor profile found.</p>
                <button
                  onClick={() => navigate('/vendor/register')}
                  className="bg-rose-600 text-white px-6 py-3 rounded-md hover:bg-rose-700"
                >
                  Create Vendor Profile
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- Helpers ---------- */
const StatCard = ({ icon: Icon, value, label }: any) => (
  <div className="bg-white rounded-lg shadow p-6">
    <div className="flex items-center">
      <Icon className="w-8 h-8 text-rose-600" />
      <div className="ml-4">
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-600">{label}</p>
      </div>
    </div>
  </div>
);

const ProfileRow = ({ label, value }: { label: string; value: string }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700">{label}</label>
    <p className="mt-1 text-sm text-gray-900">{value || '—'}</p>
  </div>
);
