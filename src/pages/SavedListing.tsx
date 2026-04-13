import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API = import.meta.env.VITE_API_URL;

type Listing = {
  id: number;
  title: string;
  location: string;
  images: string[];
  category: string; // so we can link back to correct detail page
};

const SavedListings: React.FC = () => {
  const [saved, setSaved] = useState<Listing[]>([]);

  useEffect(() => {
    const savedData = JSON.parse(localStorage.getItem("savedListings") || "[]");
    setSaved(savedData);
  }, []);

  const removeListing = (id: number) => {
    const updated = saved.filter((item) => item.id !== id);
    localStorage.setItem("savedListings", JSON.stringify(updated));
    setSaved(updated);
  };

  if (saved.length === 0) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold mb-4">No saved listings</h2>
        <Link to="/" className="text-rose-600 hover:underline">Browse Listings</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">My Saved Listings</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {saved.map((listing) => (
          <div key={listing.id} className="bg-white shadow rounded-lg overflow-hidden">
            <img
              src={`${API}${listing.images?.[0]}`}
              alt={listing.title}
              className="w-full h-48 object-cover"
            />
            <div className="p-4">
              <h3 className="text-lg font-semibold">{listing.title}</h3>
              <p className="text-gray-500">{listing.location}</p>
              <div className="flex justify-between mt-4">
                <Link
                  to={`/${listing.category}/${listing.id}`}
                  className="text-rose-600 hover:underline"
                >
                  View
                </Link>
                <button
                  onClick={() => removeListing(listing.id)}
                  className="text-gray-400 hover:text-red-600"
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SavedListings;
