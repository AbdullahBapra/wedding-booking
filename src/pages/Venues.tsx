import React, { useEffect, useState } from 'react';
import { Filter, Grid, List } from 'lucide-react';
import { motion } from 'framer-motion'; 
import ListingCard from '../components/ListingCard';
import { useNavigate, useLocation } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL;



   


type Listing = {
  id: number;
  title: string;
  description: string;
  location: string;
  city: string;
  capacity: number;
  price_range: string;
  avg_rating: string;
  review_count: number;
  vendor_name: string;
  images: string[];
  amenities: string[];
  category_name: string;
};
 

const Venues: React.FC = () => {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');



  // Filters
  const [location, setLocation] = useState('');
  const [capacity, setCapacity] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');

  const navigate = useNavigate();
  const locationObj = useLocation();

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (location) params.set('city', location);
    if (capacity) params.set('capacity', capacity);
    if (price) params.set('price_range', price);
    if (category) params.set('category', category);

    // Update URL without reloading
    navigate(`?${params.toString()}`, { replace: true });
  }, [location, capacity, price, category, navigate]);



  useEffect(() => {
  window.scrollTo({
    top: 0,
    left: 0,
    behavior: 'instant', // or 'smooth' if you want smooth scroll
  });
}, []);


  const fetchListings = () => {
    const params = new URLSearchParams();
    params.set('type', 'venue'); // Always filter for venue listings only
    if (location) params.set('city', location);
    if (capacity) params.set('capacity', capacity);
    if (price) params.set('price_range', price);
    if (category) params.set('category', category);

    fetch(`${API}/api/listings?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => setListings(d.listings))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchListings();
  }, [location, capacity, price, category]); 

  const filterOptions = {
    location: ['Karachi', 'Lahore', 'Islamabad', 'Peshawar', 'Quetta'],
    capacity: ['100', '200', '300', '400', '500' , '600', ],
     price: ['10000-20000pkr', '20000-30000pkr', '30000-40000pkr', '40000-50000pkr'],
    category: ['Wedding Halls', 'Banquet Halls', 'Lawns', 'Ballrooms'],  
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-rose-400 py-16">
        <div className="max-w-7xl mx-auto px-4 text-center font-serif">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="text-xl md:text-5xl font-philosopher text-white mb-2"
          >
            Wedding Venues
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto font-poppins"
          >
            Discover the perfect venue for your special day
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="max-w-2xl mx-auto mt-8 pt-10"
          > 
          </motion.div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <aside className="lg:w-1/4">
            <div className="bg-white rounded-lg shadow p-6 sticky top-4">
              <div className="flex items-center mb-4">
                <Filter className="h-5 w-5 mr-2" />
                <h3 className="text-xl font-philosopher">Filters</h3>
              </div>

              {([
                { label: 'Location', value: location, setter: setLocation, arr: filterOptions.location },
                { label: 'Capacity', value: capacity, setter: setCapacity, arr: filterOptions.capacity },
                { label: 'Price', value: price, setter: setPrice, arr: filterOptions.price },
                { label: 'Category', value: category, setter: setCategory, arr: filterOptions.category },
              ] as const).map(({ label, value, setter, arr }) => (
                <div key={label} className="mb-4">
                  <label className="block text-sm font-medium font-poppins mb-1">{label}</label>
                  <select
                    className="w-full border font-poppins border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-rose-500"
                    value={value}
                    onChange={(e) => setter(e.target.value)}
                  >
                    <option value="">All {label}</option>
                    {arr.map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
              ))}

              <button
                onClick={() => {
                  setLocation('');
                  setCapacity('');
                  setPrice('');
                  setCategory('');
                }}
                className="w-full mt-4 font-poppins bg-rose-500 text-sm py-2 rounded-md text-white hover:bg-rose-600 transition"
              >
                Clear All Filters
              </button>
            </div>
          </aside>

          {/* Listings */}
          <main className="lg:w-3/4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-philosopher text-gray-800">
                {loading ? 'Loading...' : `${listings.length} venues found`}
              </h2>
              <div className="flex border rounded-md">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 ${viewMode === 'grid' ? 'bg-rose-600 text-white' : ''}`}
                >
                  <Grid className="h-5 w-5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 ${viewMode === 'list' ? 'bg-rose-600 text-white' : ''}`}
                >
                  <List className="h-5 w-5" />
                </button>
              </div>
            </div>

            {loading ? (  
              <div className="grid md:grid-cols-2 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-gray-200 rounded-lg h-64 animate-pulse" />
                ))}
              </div>
            ) : listings.length > 0 ? (
              <div className={viewMode === 'grid' ? 'grid md:grid-cols-2 gap-6' : 'space-y-6'}>
                {listings.map((l) => (
                  <ListingCard key={l.id} listing={l} linkPrefix="/venues" />
                ))}
              </div>
            ) : (
              <div className="text-gray-500 font-poppins text-center py-12">
                No venues found with the selected filters.
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default Venues;