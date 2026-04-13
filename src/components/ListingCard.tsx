import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Star, Users} from 'lucide-react';

interface Listing {
  id: number;
  title: string;
  description: string;
  location: string;
  city: string;
  price_range: string;
  capacity: number;
  images: string[];
  avg_rating: string;
  review_count: number;
  vendor_name: string;
  category_name: string;
}

const API = import.meta.env.VITE_API_URL;

interface ListingCardProps {
  listing: Listing;
  linkPrefix?: string;
}

const ListingCard: React.FC<ListingCardProps> = ({ listing, linkPrefix = '/listing' }) => {
  const defaultImage =
    'https://images.pexels.com/photos/1444442/pexels-photo-1444442.jpeg?auto=compress&cs=tinysrgb&w=500';

  const imageUrl = listing.images?.[0] ? `${API}${listing.images[0]}` : defaultImage;

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      {/* Image */}
      <div className="relative">
        <img
          src={imageUrl}
          alt={listing.title || 'Listing image'}
          className="w-full h-48 object-cover"
        />

        {/* Category badge */}
        <div className="absolute top-2 left-2 bg-rose-600 text-white px-2 py-1 rounded text-sm font-poppins">
          {listing.category_name || 'Category'}
        </div>

        {/* Rating */}
        {listing.avg_rating !== '0.0' && (
          <div className="absolute top-2 right-2 bg-white rounded-full px-2 py-1 flex items-center space-x-1">
            <Star className="w-4 h-4 text-yellow-400 fill-current" />
            <span className="text-sm font-medium">{listing.avg_rating}</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Title */}
        <h3 className="text-xl font-semibold text-gray-900 mb-2 font-poppins line-clamp-1">
          {listing.title}
        </h3>

        {/* Description */}
        <p className="text-gray-600 text-sm mb-3 line-clamp-2 font-poppins">
          {listing.description}
        </p>

        {/* Info */}
        <div className="space-y-2 mb-3">
          {/* Location */}
          <div className="flex items-center text-sm text-gray-500 font-poppins">
            <MapPin className="w-4 h-4 mr-1" />
            <span>
              {listing.location}, {listing.city}
            </span>
          </div>

          {/* Capacity */}
          {listing.capacity && (
            <div className="flex items-center text-sm text-gray-500 font-poppins">
              <Users className="w-4 h-4 mr-1" />
              <span>Capacity: {listing.capacity} guests</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-center text-sm text-gray-500 font-poppins"> 
            <span>{listing.price_range}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-500 font-poppins">
            by {listing.vendor_name || 'Vendor'}
          </div>

          <div className="flex items-center space-x-2">
            {listing.review_count > 0 && (
              <span className="text-sm text-gray-500 font-poppins">
                {listing.review_count} review{listing.review_count !== 1 ? 's' : ''}
              </span>
            )}
            <Link
              to={`${linkPrefix}/${listing.id}`}
              className="bg-rose-600 text-white px-4 py-2 rounded-md text-sm hover:bg-rose-700 transition-all font-poppins"
            >
              View Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ListingCard;
