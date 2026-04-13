import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface SearchBarProps {
  categories: { id: number; name: string }[];
}

interface SearchFilters {
  type: string;      // "venue", "transport", "service"
  location: string;
  category: string;
  date: string;
}

const SearchBar: React.FC<SearchBarProps> = ({ categories }) => {
  const [filters, setFilters] = useState<SearchFilters>({
    type: '',
    location: '',
    category: '',
    date: ''
  });

  const navigate = useNavigate();

  const handleChange = (field: keyof SearchFilters, value: string) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!filters.type || !filters.location || !filters.category) {
      if (!filters.type) alert('Please select a type.');
      else if (!filters.location) alert('Please select a location.');
      else if (!filters.category) alert('Please select a category.');
      return;
    }

    const queryParams = new URLSearchParams(filters as any).toString();

    // Navigate based on type
    switch (filters.type) {
      case 'transport':
        navigate(`/transport?${queryParams}`);
        break;
      case 'service':
        navigate(`/services?${queryParams}`);
        break;
      case 'venue':
        navigate(`/venues?${queryParams}`);
        break;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 -mt-12 relative z-10 max-w-4xl mx-auto">
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* Type Dropdown */}
        <div className="relative">
          <select
            value={filters.type}
            onChange={(e) => handleChange('type', e.target.value)}
            className="outline-none font-poppins w-full px-4 py-3 text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 bg-white"
          >
            <option value="">Select Type</option>
            <option value="venue">Venue</option>
            <option value="transport">Transport</option>
            <option value="service">Service</option>
          </select>
        </div>

        {/* Location Dropdown */}
        <div className="relative">
          <select
            value={filters.location}
            onChange={(e) => handleChange('location', e.target.value)}
            className="outline-none font-poppins w-full px-4 py-3 text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 bg-white"
          >
            <option value="">Select Location</option>
            <option value="Karachi">Karachi</option>
            <option value="Lahore">Lahore</option>
            <option value="Islamabad">Islamabad</option>
          </select>
        </div>

        {/* Category Dropdown */}
        <div className="relative">
          <select
            value={filters.category}
            onChange={(e) => handleChange('category', e.target.value)}
            className="outline-none font-poppins w-full px-4 py-3 text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 bg-white"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Search Button */}
        <button
          type="submit"
          className="bg-rose-600 font-poppins text-white px-6 py-3 rounded-lg hover:bg-rose-700 transition-colors font-medium"
        >
          Search
        </button>
      </form>
    </div>
  );
};

export default SearchBar;
