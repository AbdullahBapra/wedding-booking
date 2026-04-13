import React, { useState , useEffect} from 'react';
import {
  Phone, Mail, MapPin, Clock, MessageCircle, Send, ChevronDown,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const API = import.meta.env.VITE_API_URL;

const faqs = [
  { question: "How far in advance should I book?", answer: "We recommend booking 6–12 months in advance." },
  { question: "Do you offer payment plans?", answer: "Yes, we offer flexible payment plans." },
  { question: "Can I visit venues before booking?", answer: "Absolutely! Tours can be arranged at your convenience." },
];

function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border-b border-gray-200 pb-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex justify-between items-center w-full text-left group transition-colors"
      >
        <span className="font-medium text-gray-900">{question}</span>
        <ChevronDown
          className={`h-5 w-5 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto', marginTop: 8 }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <p className="text-sm text-gray-600">{answer}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Contact() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    weddingDate: '',
    guestCount: '',
    services: [] as string[],
    message: '',
  });

     
  

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setForm(prev => ({
        ...prev,
        services: checked
          ? [...prev.services, value]
          : prev.services.filter(s => s !== value),
      }));
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
    }
  };


  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant', // or 'smooth' if you want smooth scroll
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const res = await fetch(`${API}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong');
      setSuccess(true);
      setForm({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        weddingDate: '',
        guestCount: '',
        services: [],
        message: '',
      });
    } catch (err: any) {
      setError(err.message || 'Failed to send message.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div> 
      {/* Hero */}
      <div className="bg-rose-400 py-16">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-7xl mx-auto px-4 text-center"
        >
          <h1 className="text-5xl font-philosopher text-white mb-4">Contact Us</h1>
          <p className="text-xl font-poppins text-white max-w-3xl mx-auto">
            Get in touch to start planning your perfect day
          </p>
        </motion.div>
      </div>

      <div className="py-16">
        <div className="max-w-7xl mx-auto px-4 grid lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-white rounded-lg shadow-lg p-8"
          >
            <h2 className="text-2xl font-philosopher mb-6">Send Us a Message</h2>

            {success && (
              <div className="mb-4 p-3 font-poppins bg-green-100 text-green-800 rounded">
                Message sent successfully!
              </div>
            )}
            {error && (
              <div className="mb-4 p-3 font-poppins bg-red-100 text-red-800 rounded">{error}</div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Name */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
                  <input
                    name="firstName"
                    value={form.firstName}
                    onChange={handleChange}
                    required
                    placeholder="Jane"
                    className="w-full font-poppins px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
                  <input
                    name="lastName"
                    value={form.lastName}
                    onChange={handleChange}
                    required
                    placeholder="Doe"
                    className="w-full font-poppins px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all"
                  />
                </div>
              </div>

              {/* Email & Phone */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    placeholder="jane@example.com"
                    className="w-full font-poppins px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="(555) 123-4567"
                    className="w-full font-poppins px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all"
                  />
                </div>
              </div>

              {/* Date & Guest Count */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Wedding Date</label>
                  <input
                    type="date"
                    name="weddingDate"
                    value={form.weddingDate}
                    onChange={handleChange}
                    className="w-full font-poppins px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Guest Count</label>
                  <select
                    name="guestCount"
                    value={form.guestCount}
                    onChange={handleChange}
                    className="w-full font-poppins px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all"
                  >
                    <option value="">Select guest count</option>
                    {['1-50', '51-100', '101-150', '151-200', '200+'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Services */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 font-poppins">Services Interested In</label>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {['Venue Booking', 'Photography', 'Catering', 'Transportation', 'Entertainment', 'Full Planning'].map(s => (
                    <label key={s} className="flex items-center">
                      <input
                        type="checkbox"
                        value={s}
                        checked={form.services.includes(s)}
                        onChange={handleChange}
                        className="mr-2 font-poppins h-4 w-4 text-rose-600 border-gray-300 rounded focus:ring-rose-500"
                      />
                      {s}
                    </label>
                  ))}
                </div>
              </div>

              {/* Message */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 font-poppins">Message</label>
                <textarea
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  rows={5}
                  placeholder="Tell us about your dream wedding..."
                  className="font-poppins w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all"
                ></textarea>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full font-poppins bg-rose-600 text-white py-3 rounded-md shadow-sm hover:bg-rose-700 disabled:opacity-50 flex items-center justify-center transition-all duration-300 transform hover:scale-105"
              >
                {loading ? 'Sending...' : (<><Send className="w-5 h-5 mr-2" />Send Message</>)}
              </button>
            </form>
          </motion.div>

          {/* Contact Info & FAQ */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            <div className="bg-white p-8 rounded-lg shadow-lg">
              <h2 className="font-philosopher text-2xl mb-6">Get In Touch</h2>
              {[{
                icon: <Phone className="h-6 w-6 text-blue-600" />,
                title: 'Phone',
                lines: ['(555) 123-4567', 'Mon-Fri: 9am-6pm']
              }, {
                icon: <Mail className="h-6 w-6 text-green-600" />,
                title: 'Email',
                lines: ['info@weddingvenues.com', 'bookings@weddingvenues.com']
              }, {
                icon: <MapPin className="h-6 w-6 text-purple-600" />,
                title: 'Office',
                lines: ['123 Wedding Street', 'Celebration City, CC 12345']
              }, {
                icon: <Clock className="h-6 w-6 text-rose-600" />,
                title: 'Hours',
                lines: ['Mon-Fri: 9-18', 'Sat: 10-16', 'Sun: by appointment']
              }, {
                icon: <MessageCircle className="h-6 w-6 text-yellow-600" />,
                title: 'Live Chat',
                lines: ['Available on website', 'Mon-Fri: 9-17']
              }].map(({ icon, title, lines }) => (
                <div key={title} className="flex items-start mb-6">
                  <div className="p-3 bg-gray-100 rounded-full transition-transform hover:scale-110 hover:rotate-6">{icon}</div>
                  <div className="ml-4">
                    <h3 className="text-lg font-philosopher">{title}</h3>
                    {lines.map(l => <p key={l} className="text-gray-600 font-poppins">{l}</p>)}
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white p-8 rounded-lg shadow-lg">
              <h3 className="text-xl mb-4 font-philosopher">FAQ</h3>
              <div className="space-y-4 font-poppins">
                {faqs.map((faq, i) => <FAQItem key={i} {...faq} />)}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
