import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Phone, Mail, MapPin, Facebook, Twitter, Instagram } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Heart className="w-8 h-8 text-rose-500" />
              <span className="text-3xl font-philosopher">WeddingVenue</span>
            </div>
            <p className="text-gray-300 font-poppins">
              Your trusted partner for finding the perfect wedding venues, services, and transport solutions.
            </p>
            <div className="flex space-x-4">
              <Facebook className="w-6 h-6 text-gray-300 hover:text-white cursor-pointer transition-colors" />
              <Twitter className="w-6 h-6 text-gray-300 hover:text-white cursor-pointer transition-colors" />
              <Instagram className="w-6 h-6 text-gray-300 hover:text-white cursor-pointer transition-colors" />
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg  mb-4 font-poppins">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link to="/venues" className="text-gray-300 hover:text-white transition-colors font-poppins">Venues</Link></li>
              <li><Link to="/services" className="text-gray-300 hover:text-white transition-colors font-poppins">Services</Link></li>
              <li><Link to="/transport" className="text-gray-300 hover:text-white transition-colors font-poppins">Transport</Link></li>
              <li><Link to="/about" className="text-gray-300 hover:text-white transition-colors font-poppins">About Us</Link></li>
              <li><Link to="/contact" className="text-gray-300 hover:text-white transition-colors font-poppins">Contact</Link></li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-lg font-poppins mb-4">Categories</h3>
            <ul className="space-y-2">
              <li><Link to="/venues?category=wedding-halls" className="text-gray-300 hover:text-white transition-colors font-poppins">Wedding Halls</Link></li>
              <li><Link to="/venues?category=banquet-halls" className="text-gray-300 hover:text-white transition-colors font-poppins">Banquet Halls</Link></li>
              <li><Link to="/services?category=photographers" className="text-gray-300 hover:text-white transition-colors font-poppins">Photographers</Link></li>
              <li><Link to="/services?category=caterers" className="text-gray-300 hover:text-white transition-colors font-poppins">Caterers</Link></li>
              <li><Link to="/transport?category=luxury-cars" className="text-gray-300 hover:text-white transition-colors font-poppins">Luxury Cars</Link></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-poppins mb-4">Contact Info</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Phone className="w-5 h-5 text-rose-500" />
                <span className="text-gray-300 font-poppins">+92354365416</span>
              </div>
              <div className="flex items-center space-x-2">
                <Mail className="w-5 h-5 text-rose-500" />
                <span className="text-gray-300 font-poppins">info@weddingvenue.com</span>
              </div>
              <div className="flex items-center space-x-2">
                <MapPin className="w-5 h-5 text-rose-500" />
                <span className="text-gray-300 font-poppins">Branch Office, Karchi City Pakistan</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center ">
          <p className="text-gray-300 font-poppins">
            © {new Date().getFullYear()} WeddingVenue. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  ); 
};

export default Footer;