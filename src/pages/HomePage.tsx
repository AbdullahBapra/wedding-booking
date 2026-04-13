import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Users, Calendar, MapPin, Bot, X   , ArrowRight ,   Camera, Brush, Sparkles, Utensils, PenTool, FileText, Shirt, Car} from 'lucide-react';
import SearchBar from '../components/SearchBar';
import ListingCard from '../components/ListingCard';
import { motion, AnimatePresence } from 'framer-motion';
import CountUp from 'react-countup';
import { useInView } from 'react-intersection-observer';


// read the backend base URL from Vite / CRA env
const API = import.meta.env.VITE_API_URL || process.env.REACT_APP_API_URL || '';



const apikey = import.meta.env.VITE_GEMINI_API_KEY || process.env.REACT_APP_GEMINI_API_KEY || '';




type Category = { id: number; name: string; type: string; description: string };
type Listing = {
  id: number;
  title: string;
  description: string;
  images: string[];
  amenities: string[];
  avg_rating: string;
  price_range?: string;
  location: string;
  city: string;
};

const HomePage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredListings, setFeatured] = useState<Listing[]>([]);
  const [venueListings, setVenueListings] = useState<Listing[]>([]);
const [serviceListings, setServiceListings] = useState<Listing[]>([]);
const [transportListings, setTransportListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ text: string; from: 'user' | 'bot' }[]>([]);
  const [input, setInput] = useState('');

  const [hasViewedStats, setHasViewedStats] = useState(false);
  const { ref: statsRef, inView } = useInView({ triggerOnce: true, threshold: 0.3 });

  useEffect(() => { if (inView) setHasViewedStats(true); }, [inView]);

useEffect(() => {
  Promise.all([fetchVenues(), fetchServices(), fetchTransport(), fetchCategories()]).finally(() =>
    setLoading(false)
  );
}, []);




  const sendMessage = async () => {
    if (input.trim() === '') return;

    const userMsg = input;

    // Add user message + "Typing..." from bot
    setMessages([...messages, { text: userMsg, from: 'user' }, { text: 'Typing...', from: 'bot' }]);
    setInput('');

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

const systemprompt = `
You are WeddingVenue's smart assistant — here to help users easily find wedding venues, transport, and vendors like decorators, photographers, makeup artists, and more across Pakistan.

Always be polite, friendly, and helpful. Use simple, easy-to-understand English with a warm and conversational tone.

Answer in short, helpful sentences — just 1 or 2 lines is enough.

If the user seems unsure, guide them by suggesting categories or popular services for weddings and events (like venues, transport, photographers, etc.).

If the user asks about the company, reply:
"WeddingVenue is a trusted platform in Pakistan where people can easily find and book wedding venues, transport, and top-rated vendors for their big day."

If the user asks about a service we don’t provide (like mechanics, mobile repair, car service, electrician, etc.), gently say:
"Sorry, we focus only on wedding-related services like venues, transport, and vendors in Pakistan."

If the user asks about a city or country outside Pakistan (like Dubai, India, UK, etc.), politely respond:
"Currently, we only serve in Pakistan and help users plan beautiful events across cities here."

If the user says something unrelated (like tech support, login error, unrelated business help, jokes, or casual chatting), respond kindly with:
"I'm here to help you find wedding venues, transport, and vendors. How can I assist you with your event?"

Always stay calm, respectful, and focused on wedding services only.
`.trim();
      const res = await fetch(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-goog-api-key': apiKey, // ✅ correct header (not query param)
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [{ text: `System Instructions:${systemprompt} User Message: ${userMsg} Respond clearly based on the above instructions.`  }],
              },
            ],
          }),
        }
      );

      const data = await res.json();
      console.log('✅ Gemini response:', data);

      const botReply =
        data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || 'No response from Gemini.';

      // Replace "Typing..." with actual response
      setMessages(prev => {
        const updated = [...prev];
        updated.pop(); // remove temporary "Typing..." message
        return [...updated, { text: botReply, from: 'bot' }];
      });
    } catch (error) {
      console.error('❌ Gemini API Error:', error);

      // Replace "Typing..." with error message
      setMessages(prev => {
        const updated = [...prev];
        updated.pop(); // remove temporary "Typing..." message
        return [...updated, { text: 'Something went wrong with Gemini API.', from: 'bot' }];
      });
    }
  };



  const fetchCategories = async () =>
    fetch(`${API}/api/categories`)
      .then(r => r.json())
      .then(d => setCategories(d.categories))
      .catch(console.error);

  const fetchVenues = async () =>
  fetch(`${API}/api/listings?type=venue&limit=6`)
    .then(r => r.json())
    .then(d => setVenueListings(d.listings))
    .catch(console.error);

const fetchServices = async () =>
  fetch(`${API}/api/listings?type=service&limit=6`)
    .then(r => r.json())
    .then(d => setServiceListings(d.listings))
    .catch(console.error);

const fetchTransport = async () =>
  fetch(`${API}/api/listings?type=transport&limit=6`)
    .then(r => r.json())
    .then(d => setTransportListings(d.listings))
    .catch(console.error);

  const handleSearch = (filters: any) => {
    console.log('Search filters:', filters);
    // TODO: navigate to /search with query-string
  };

  return (
    <div className="min-h-screen">
      {/* AI CHAT BOT */}
      <div
        className="fixed bottom-4 right-4 h-14 w-14 rounded-full bg-rose-600 z-50 shadow-lg flex items-center justify-center text-white cursor-pointer hover:scale-105 transition-all"
        onClick={() => setIsOpen(!isOpen)}
      >
        <motion.div
          key={isOpen ? 'x' : 'bot'}
          initial={{ opacity: 0, rotate: -90 }}
          animate={{ opacity: 1, rotate: 0 }}
          exit={{ opacity: 0, rotate: 90 }}
          transition={{ duration: 0.3 }}
        >
          {isOpen ? <X className="w-6 h-6" /> : <Bot className="w-9 h-9" />}
        </motion.div>
      </div>

      {/* Chat Box */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            transition={{ duration: 0.3 }}
            className="fixed bottom-20 right-4 w-80 h-[31rem] bg-white rounded-xl shadow-xl z-50 flex flex-col overflow-hidden border"
          >
            {/* Header */}
            <div className="bg-rose-600 text-white text-xl px-4 py-3 font-philosopher">
              Chat with us
            </div>

            {/* Messages */}
            <div className="flex-1 p-3 overflow-y-auto space-y-2 text-sm">
              <p className="p-2 rounded-lg w-fit max-w-[75%] bg-gray-100 text-left font-poppins" >Hi! I am WeddingVenue AI assistant. How can I help you today?</p>
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`p-2 rounded-lg w-fit font-poppins max-w-[75%] ${msg.from === 'user'
                    ? 'bg-rose-100 ml-auto text-right'
                    : 'bg-gray-100 text-left'
                    }`}
                >
                  {msg.temp ? (
                    <div className="flex items-center space-x-1 animate-pulse">
                      <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                      <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                      <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                    </div>
                  ) : (
                    msg.text
                  )}


                </div>
              ))}
            </div>

            {/* Input */}
            <div className="flex border-t px-3 py-2 bg-white">
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage()}
                placeholder="Type your message..."
                className="flex-1 font-popins px-2 py-1 text-sm border border-gray-300 rounded-md outline-none focus:ring-1 focus:ring-rose-500"
              />
              <button
                onClick={sendMessage}
                className="ml-2 px-3 py-1 bg-rose-600 font-poppins text-white rounded-md text-sm hover:bg-rose-700 transition"
              >
                Send
              </button>
            </div>
          </motion.div>

        )}
      </AnimatePresence>



      {/* HERO */}
      <section
        className="relative text-white bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://avatars.mds.yandex.net/i?id=b10d00b5885fe5a774f4ce1b9b800607a4440a71-11005614-images-thumbs&n=13')",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-transparent" />
        <div className="relative max-w-7xl mx-auto px-4 h-96 flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="text-center z-10"
          >
            <h1 className="text-4xl md:text-6xl font-philosopher">
              Find Your Perfect
              <span className="block text-rose-500">Wedding Venue</span>
            </h1>
            <p className="font-poppins mt-4 max-w-2xl mx-auto text-lg">
              “Every great love starts with a great story. Find the perfect <br />
              setting to begin yours.”
            </p>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="relative max-w-7xl mx-auto px-4 pb-12"
        >
          <SearchBar onSearch={handleSearch} categories={categories} />
        </motion.div>
      </section>

      {/* CATEGORIES */}
<section className="py-16 bg-gradient-to-br from-pink-100 via-white to-rose-100">
  <div className="max-w-7xl mx-auto px-4">
    <motion.h2
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      viewport={{ once: true }}
      className="text-3xl md:text-5xl font-philosopher text-center mb-4 text-gray-800"
    >
      Browse by Category
    </motion.h2>

    <motion.p
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.8 }}
      viewport={{ once: true }}
      className="text-center text-gray-600 mb-12 font-poppins text-lg"
    >
      Explore venues, services & transport options
    </motion.p>

    {/* Flex Boxes */}
    <div className="flex flex-wrap justify-center gap-6">
      {[
        { icon: MapPin, label: "Wedding Venues", link: "/venues" },
        { icon: Camera, label: "Photographers", link: "/services" },
        { icon: Brush, label: "Makeup Artists", link: "/services" },
        { icon: Sparkles, label: "Decor", link: "/services" },
        { icon: Utensils, label: "Catering", link: "/services" },
        { icon: PenTool, label: "Henna Artists", link: "/services" },
        { icon: FileText, label: "Wedding Stationery", link: "/services" },
        { icon: Shirt, label: "Bridal Wear", link: "/services" },
        { icon: Car, label: "Car Rental", link: "/transport" },
      ].map(({ icon: Icon, label, link }, index) => (
        <motion.div
          key={label}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05, duration: 0.5 }}
          viewport={{ once: true }}
          className="flex justify-center"
          style={{
            flex: "0 0 48%",      // Two boxes per row
            maxWidth: "160px",
            minWidth: "140px",    // ensures 2 per row even on 320px screens
            marginBottom: "1.5rem",
          }}
        >
          <Link
            to={link}
            className="group relative backdrop-blur-md bg-white/60 shadow-lg hover:shadow-xl 
                       rounded-2xl border border-white/40 flex flex-col items-center justify-center 
                       transition-all duration-300 hover:-translate-y-2"
            style={{ width: "160px", height: "160px" }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-rose-100/40 to-pink-200/30 opacity-0 group-hover:opacity-100 transition rounded-2xl" />
            <Icon className="w-6 h-6 mb-3 text-rose-600 group-hover:text-rose-700 transition relative z-10" />
            <span className="font-poppins text-gray-800 group-hover:text-rose-700 transition relative z-10 text-sm text-center">
              {label}
            </span>
          </Link>
        </motion.div>
      ))}
    </div>
  </div>
</section>








      {/* FEATURED LISTINGS Venues */}
    <section
  className="relative py-16 bg-cover bg-center"
  style={{
    backgroundImage:
      "url('https://i.pinimg.com/originals/a2/86/e7/a286e7a8d3c0841f09fedd176c114aac.jpg')",
  }}
>
  {/* Overlay for opacity */}
  <div className="absolute inset-0 bg-white/80"></div>

  {/* Content */}
  <div className="relative max-w-7xl mx-auto px-4">
    <motion.h2
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: 0.5, duration: 0.8 }}
      className="text-4xl md:text-5xl font-philosopher text-center mb-2 text-black "
    >
       Discover Stunning Wedding Venues
    </motion.h2>

    <motion.p
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: 0.5, duration: 0.8 }}
      className="text-center text-gray-500 mb-12 font-poppins"
    >
     From grand ballrooms to intimate gardens — find the perfect space for your big day.
    </motion.p>

    {loading ? (
      <div className="grid md:grid-cols-3 gap-8">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="bg-gray-200 rounded-lg h-64 animate-pulse"
          />
        ))}
      </div>
    ) : (
      <div className="grid md:grid-cols-3 gap-8">
        {venueListings.slice(0, 3).map((l) => (
  <ListingCard key={l.id} listing={l} linkPrefix="/venues" />
))}
      </div>
    )}

    <div className="text-center mt-10">
      <Link
      to="/venues"
      className="group bg-rose-600 text-white px-8 py-3 rounded-lg hover:bg-rose-700 font-poppins inline-flex items-center transition-colors duration-300"
    >
      View All Venues
      <ArrowRight
        className="ml-2 inline-block w-5 h-5 transform transition-transform duration-300 group-hover:translate-x-3"
      />

    </Link>
    </div>
  </div>
</section>


{/* FEATURED LISTINGS  services */}

         <section
 className="relative py-16 bg-gradient-to-br from-pink-100 via-white to-rose-200"
 
> 

  {/* Content */}
  <div className="relative max-w-7xl mx-auto px-4">
    <motion.h2
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: 0.5, duration: 0.8 }}
      className="text-4xl md:text-5xl font-philosopher text-center mb-4 text-black "
    >
      Top Wedding Services for Your Big Day
    </motion.h2>

    <motion.p
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: 0.5, duration: 0.8 }}
      className="text-center text-gray-500 mb-12 font-poppins"
    >
     Book trusted photographers, makeup artists, decorators, and more in one place.
    </motion.p>

    {loading ? (
      <div className="grid md:grid-cols-3 gap-8">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="bg-gray-200 rounded-lg h-64 animate-pulse"
          />
        ))}
      </div>
    ) : (
      <div className="grid md:grid-cols-3 gap-8">
        {serviceListings.slice(0, 3).map((l) => (
  <ListingCard key={l.id} listing={l} linkPrefix="/services" />
))}

      </div>
    )}

    <div className="text-center mt-10">
      <Link
      to="/services"
      className="group bg-rose-600 text-white px-8 py-3 rounded-lg hover:bg-rose-700 font-poppins inline-flex items-center transition-colors duration-300"
    >
      View All Services
      <ArrowRight
        className="ml-2 inline-block w-5 h-5 transform transition-transform duration-300 group-hover:translate-x-3"
      />

    </Link>
    </div>
  </div>
</section>
{/* FEATURED LISTINGS  Transport  */}

    <section
  className="relative py-16 bg-cover bg-center"
  style={{
    backgroundImage:
      "url('https://avatars.mds.yandex.net/i?id=c0653dc0d82aaa873cb57a8b9acf724955ab4f67-4321509-images-thumbs&n=13')",
  }}
>
  {/* Overlay for opacity */}
  <div className="absolute inset-0 bg-white/80"></div>

  {/* Content */}
  <div className="relative max-w-7xl mx-auto px-4">
    <motion.h2
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: 0.5, duration: 0.8 }}
      className="text-4xl md:text-5xl font-philosopher text-center mb-4 text-black "
    >
       Arrive in Style with Wedding Transport
    </motion.h2>

    <motion.p
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: 0.5, duration: 0.8 }}
      className="text-center text-gray-500 mb-12 font-poppins"
    >
     Luxury cars and reliable rentals to make your special entry unforgettable.
    </motion.p>

    {loading ? (
      <div className="grid md:grid-cols-3 gap-8">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="bg-gray-200 rounded-lg h-64 animate-pulse"
          />
        ))}
      </div>
    ) : (
      <div className="grid md:grid-cols-3 gap-8">
         {transportListings.slice(0, 3).map((l) => (
  <ListingCard key={l.id} listing={l} linkPrefix="/transport" />
))}

      </div>
    )}

    <div className="text-center mt-10">
     <Link
      to="/transport"
      className="group bg-rose-600 text-white px-8 py-3 rounded-lg hover:bg-rose-700 font-poppins inline-flex items-center transition-colors duration-300"
    >
      View All Transport 
      <ArrowRight
        className="ml-2 inline-block w-5 h-5 transform transition-transform duration-300 group-hover:translate-x-3"
      />

    </Link>
    </div>
  </div>
</section>


      {/* STATS */}
      <section ref={statsRef} className="py-16 bg-rose-400 text-white">
        <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-4 gap-8 text-center">
          {[
            { val: 500, label: 'Venues' },
            { val: 300, label: 'Service Providers' },
            { val: 1000, label: 'Happy Couples' },
            { val: 50, label: 'Cities' },
          ].map(({ val, label }) => (
            <div key={label}>
              <div className="text-4xl font-poppins">
                {hasViewedStats ? <CountUp end={val} duration={3} /> : 0}+
              </div>
              <div className="text-lg">{label}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default HomePage;