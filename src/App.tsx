import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ListingDetailsPage from './pages/ListingDetailsPage';
import VendorDashboard from './pages/VendorDashboard';
import Venues from './pages/Venues';
import Services from './pages/Services';
import Transport from './pages/Transport';
import About from './pages/About';
import Contact from './pages/Contact';
import CreateListing from './pages/CreatListing';
import VendorRegister from './pages/VendorRegister';
import AdminDashboard from './pages/AdminDashboard';
import EditListing from './pages/EditListing';
import ListingDetail from './pages/ListingDetailsPage';
function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/listing/:id" element={<ListingDetailsPage />} />
              <Route path="/vendor/dashboard" element={<VendorDashboard />} />
              <Route path="/venues" element={<Venues />} />
              <Route path="/services" element={<Services />} />
              <Route path="/transport" element={< Transport />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/vendor/create-listing" element={<CreateListing />} />
              <Route path="/vendor/register" element={<VendorRegister />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/vendor/edit-listing/:id" element={<EditListing />} /> 
              <Route path="/venues/:id" element={<ListingDetail />} />
              <Route path="/services/:id" element={<ListingDetail />} />
              <Route path="/transport/:id" element={<ListingDetailsPage />} />

              <Route path="*" element={<div className="text-4xl text-center m-10">404 Not Found</div>} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;