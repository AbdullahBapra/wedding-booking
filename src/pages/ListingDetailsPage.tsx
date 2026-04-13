import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, MapPin, Users, Star, Phone, Mail, Calendar, Heart, MessageCircle,
  ChevronLeft, ChevronRight, X, Copy   // <-- Add these
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import ReviewCard from '../components/ReviewCard';
import BookingCalendar from '../components/BookingCalendar';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const defaultImage =
  'https://images.pexels.com/photos/1444442/pexels-photo-1444442.jpeg?auto=compress&cs=tinysrgb&w=800';

function ListingDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();

  const [listing, setListing] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCalendar, setShowCalendar] = useState(false);
  const [showInquiryForm, setShowInquiryForm] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [showPhone, setShowPhone] = useState(false);
const [showContactModal, setShowContactModal] = useState(false);
const [copied, setCopied] = useState<string | null>(null);

// Example vendor numbers (can come from API later)
const vendorPhones: string[] = listing?.phones?.length ? listing.phones : [];

const copyToClipboard = (num: string) => {
  navigator.clipboard.writeText(num);
  setCopied(num);
  setTimeout(() => setCopied(null), 1500);
};




  const [inquiryData, setInquiryData] = useState({
    full_name: '',
    email: '', 
    event_date: '',
    guest_count: '',
    message: ''
  });

  const [reviewData, setReviewData] = useState({
    rating: 5,
    comment: '',
    name: '' // guest name
  });

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [reviews, setReviews] = useState<any[]>([]);

  // Fetch listing data on mount
  useEffect(() => {
    if (id) {
      fetchListing();
      fetchReviews();

    }
  }, [id],);
  useEffect(() => {
  window.scrollTo({
    top: 0,
    left: 0,
    behavior: 'instant', // or 'smooth' if you want smooth scroll
  });
}, []);

  const fetchListing = async () => {
    try {
      const headers: any = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch(`${API}/api/listings/${id}`, { headers });
      if (!res.ok) throw new Error('Failed to fetch listing');
      const data = await res.json();
      setListing(data.listing);
    } catch (err: any) {
      setError(err.message || 'Failed to load listing');
    } finally {
      setLoading(false);
    }
  };


  const fetchReviews = async () => {
    try {
      const res = await fetch(`${API}/api/reviews/listing/${id}`);
      if (!res.ok) throw new Error('Failed to fetch reviews');
      const data = await res.json();
      setReviews(data.reviews);
    } catch {
      setReviews([]);
    }
  };

  const images = listing?.images?.length
    ? listing.images.map((img: string) => `${API}${img}`)
    : [defaultImage];

  const handlePrev = () => {
    setCurrentImageIndex((prev) =>
      prev === 0 ? images.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setCurrentImageIndex((prev) =>
      prev === images.length - 1 ? 0 : prev + 1
    );
  };

  const handleInquiry = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!inquiryData.full_name || !inquiryData.email ) {
      alert("Please fill in all required fields.");
      return;
    }

    // Fix: Map frontend fields to backend expected fields
    const payload = {
      listing_id: id,
      message: inquiryData.message,
      event_date: inquiryData.event_date || null, // "YYYY-MM-DD"
      guest_count: inquiryData.guest_count ? Number(inquiryData.guest_count) : null,
      guest_name: inquiryData.full_name,
      guest_email: inquiryData.email
    };

    try {
      const res = await fetch(`${API}/api/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to send inquiry');
      alert('Inquiry sent successfully!');
      setShowInquiryForm(false);
      setInquiryData({
        full_name: '',
        email: '',
        phone: '',
        event_date: '',
        guest_count: '',
        message: ''
      });
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleReview = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: any = {
        listing_id: id,
        rating: reviewData.rating,
        comment: reviewData.comment,
        user_name: user ? user.full_name || user.name : reviewData.name
      };

      const headers: any = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch(`${API}/api/reviews`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to submit review');
      }

      setReviews((prev) => [...prev, payload]);

      setShowReviewForm(false);
      setReviewData({ rating: 5, comment: '', name: '' });
      await fetchListing();
      alert('Review submitted successfully!');
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading)
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-rose-600"></div>
      </div>
    );

  if (error || !listing)
    return (
      <div className="flex items-center justify-center h-screen text-center">
        <p>{error || 'Listing not found'}</p>
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Back button */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-5 h-5 mr-2" /> Back
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Image Gallery */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
          <div className="relative lg:col-span-2 overflow-hidden rounded-lg">
            <AnimatePresence mode="wait">
              <motion.img
                key={currentImageIndex}
                src={images[currentImageIndex]}
                alt={listing.title}
                className="w-full h-96 object-cover"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
              />
            </AnimatePresence>
            {images.length > 1 && (
              <>
                <button
                  onClick={handlePrev}
                  className="absolute top-1/2 left-3 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white p-2 rounded-full"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={handleNext}
                  className="absolute top-1/2 right-3 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white p-2 rounded-full"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {images.slice(1, 5).map((img, i) => (
              <img
                key={i}
                src={img}
                alt={`thumb-${i}`}
                className="w-full h-44 object-cover rounded-lg cursor-pointer hover:opacity-80"
                onClick={() => setCurrentImageIndex(i + 1)}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow p-6 relative">

<div className="relative">
  {/* Phone Icon (desktop floating, mobile bottom sticky) */}
  <div
    className="hidden sm:block absolute top-4 right-5 bg-rose-600 p-2 rounded-full cursor-pointer shadow-md hover:scale-105 transition"
    onClick={() => setShowContactModal(true)}
  >
    <Phone className="w-7 h-7 text-white" />
  </div>

  {/* Mobile Sticky Button */}
  <div className="sm:hidden fixed bottom-5 right-5 z-50">
    <button
      onClick={() => setShowContactModal(true)}
      className="bg-rose-600 p-4 rounded-full shadow-lg hover:scale-110 transition flex items-center justify-center"
    >
      <Phone className="w-6 h-6 text-white" />
    </button>
  </div>

  {/* Modal */}
  {showContactModal && (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      {/* Glassmorphism backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={() => setShowContactModal(false)}
      />

      {/* Modal Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 30 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="relative bg-white rounded-2xl shadow-2xl p-6 w-96 max-w-[90%] border border-rose-100"
      >
        {/* Close button */}
        <button
          onClick={() => setShowContactModal(false)}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-700 transition"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="mx-auto w-12 h-12 flex items-center justify-center bg-rose-100 rounded-full mb-3">
            <Phone className="w-6 h-6 text-rose-600" />
          </div>
          <h2 className="text-2xl font-bold font-poppins text-gray-900">
             Contact Us
          </h2>
          <p className="text-gray-500 mt-1 font-poppins">{listing.title}</p>
        </div>

        {/* Numbers list */}
        <motion.div
          initial="hidden"
          animate="show"
          variants={{
            hidden: { opacity: 0, y: 10 },
            show: { opacity: 1, y: 0, transition: { staggerChildren: 0.1 } },
          }}
          className="space-y-3"
        >
          {vendorPhones.length > 0 ? (
  vendorPhones.map((num, i) => (
    <motion.div
      key={i}
      variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
      className="flex items-center justify-between bg-gradient-to-r from-rose-50 to-pink-50 border border-rose-100 rounded-xl px-4 py-3 shadow-sm hover:shadow-md transition"
    >
      <div className="flex items-center space-x-2">
        <Phone className="w-5 h-5 text-rose-600" />
        {/* make it clickable to call directly */}
        <a href={`tel:${num}`} className="font-medium text-gray-800 font-poppins hover:underline">
          {num}
        </a>
      </div>
      <button
        onClick={() => copyToClipboard(num)}
        className="flex items-center justify-center rounded-full p-2 hover:bg-rose-100 transition"
      >
        <Copy className={`w-5 h-5 ${copied === num ? 'text-green-600' : 'text-rose-600'}`} />
      </button>
    </motion.div>
  ))
) : (
  <p className="text-gray-500 text-center">No contact numbers provided.</p>
)}

        </motion.div>
      </motion.div>
    </div>
  )}
</div>


              
              <h1 className="text-3xl font-poppins mb-2">{listing.title}</h1>
              <div className="flex items-center text-gray-600 mb-2 font-poppins">
                <MapPin className="w-5 h-5 mr-2" /> {listing.location}, {listing.city}
              </div>
              {listing.capacity && (
                <div className="flex items-center font-poppins text-gray-600 mb-2">
                  <Users className="w-5 h-5 mr-2" /> Capacity: {listing.capacity} guests
                </div>
              )}
              <div className="flex items-center mb-4">
                <Star className="w-5 h-5 text-yellow-400 fill-current" />
                <span className="ml-1 font-medium font-poppins">{listing.avg_rating || 0}</span>
                <span className="ml-1 text-gray-600 font-poppins">
                  ( {listing.review_count} review{listing.review_count !== 1 ? 's' : ''})
                </span>
              </div>
              
              <p className="text-gray-600 font-poppins mb-2">{listing.amenities}</p>

              <p className="text-gray-700 font-poppins">{listing.description}</p>
            </div>

            {/* Reviews */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-poppins ">Reviews</h2>
                <button
                  onClick={() => setShowReviewForm(!showReviewForm)}
                  className="bg-rose-600  font-poppins text-white px-4 py-2 rounded-md"
                >
                  Write Review
                </button>
              </div>
              {showReviewForm && (
                <form onSubmit={handleReview} className="mb-6">
                  {!user && (
                    <div className="mb-4">
                      <label className="block mb-1">Your Name</label>
                      <input
                        type="text"
                        value={reviewData.name}
                        onChange={(e) => setReviewData({ ...reviewData, name: e.target.value })}
                        required
                        className="w-full border rounded-md p-2"
                        placeholder="Enter your name"
                        />
                    </div>
                      )}
                  <div className="mb-4">
                    <label className="block mb-1">Rating</label>
                    <div className="flex space-x-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewData({ ...reviewData, rating: star })}
                          className={`w-8 h-8 ${star <= reviewData.rating ? 'text-yellow-400' : 'text-gray-300'}`}
                        >
                          <Star className="w-full h-full fill-current" />
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    value={reviewData.comment}
                    onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
                    className="w-full border rounded-md p-2"
                    rows={3}
                    placeholder="Share your experience..."
                    required
                  />
                  <div className="flex space-x-2 mt-2">
                    <button type="submit" className="bg-rose-600 text-white px-4 py-2 rounded-md">Submit</button>
                    <button type="button" onClick={() => setShowReviewForm(false)} className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md">Cancel</button>
                  </div>
                </form>
              )}
              {reviews.length > 0 ? (
                <div className="space-y-4">
                  {reviews.map((r: any, idx: number) => (
                    <ReviewCard key={r.id || idx} review={{
                      ...r,
                      user: r.user_name ? { full_name: r.user_name } : undefined,
                      user_name: r.guest_name || r.user_name
                    }} />
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 font-poppins">No reviews yet.</p>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-1 space-y-6">
            {/* Inquiry Form */}
            <div className="bg-white rounded-lg shadow p-6">
              {!showInquiryForm ? (
                <button
                  onClick={() => setShowInquiryForm(true)}
                  className="w-full bg-rose-600 text-white py-3 rounded-md flex items-center justify-center space-x-2"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>Send Inquiry</span>
                </button>
              ) : (
                <form onSubmit={handleInquiry} className="space-y-3">
                  <input
                    type="text"
                    value={inquiryData.full_name}
                    onChange={(e) => setInquiryData({ ...inquiryData, full_name: e.target.value })}
                    placeholder="Full Name"
                    required
                    className="w-full border rounded-md p-2"
                  />
                  <input
                    type="email"
                    value={inquiryData.email}
                    onChange={(e) => setInquiryData({ ...inquiryData, email: e.target.value })}
                    placeholder="Email"             
                    required
                    className="w-full border rounded-md p-2"
                  />
                  <input
                    type="date"
                    value={inquiryData.event_date}
                    onChange={(e) => setInquiryData({ ...inquiryData, event_date: e.target.value })}
                    className="w-full border rounded-md p-2"
                  />
                  <input
                    type="number"
                    value={inquiryData.guest_count}
                    onChange={(e) => setInquiryData({ ...inquiryData, guest_count: e.target.value })}
                    placeholder="Number of guests"
                    className="w-full border rounded-md p-2"
                  />
                  <textarea
                    value={inquiryData.message}
                    onChange={(e) => setInquiryData({ ...inquiryData, message: e.target.value })}
                    placeholder="Tell us about your event..."
                    className="w-full border rounded-md p-2"
                  />
                  <div className="flex space-x-2">
                    <button type="submit" className="flex-1 bg-rose-600 text-white py-2 rounded-md">Send</button>
                    <button type="button" onClick={() => setShowInquiryForm(false)} className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-md">Cancel</button>
                  </div>
                </form>
              )}
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <button onClick={() => setShowCalendar(!showCalendar)} className="w-full bg-rose-600 text-white py-3 rounded-md mb-2">
                <Calendar className="w-5 h-5 inline mr-2" /> {showCalendar ? 'Hide Availability' : 'Check Availability'}
              </button>
              {showCalendar && (
                <BookingCalendar
                  listingId={listing.id}
                  isVendor={user?.role === 'vendor'}
                  token={token || ''}
                  notAvailableDates={listing.not_available_dates || []} // ✅ yeh add karo
                />
              )}
            </div>
          </aside>
          
        </div>
      </div>
    </div>
  );
};

export default ListingDetailsPage;