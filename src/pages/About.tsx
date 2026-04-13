import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import {
  Heart, Users, Award, Calendar,
  Quote
} from 'lucide-react';



  

const testimonials = [
  {
    name: 'Sarah & Mike',
    quote: 'Our wedding was everything we dreamed of, thanks to this amazing team!',
    image: 'https://randomuser.me/api/portraits/women/65.jpg',
  },
  {
    name: 'Emily & John',
    quote: 'Beautiful venues, top-notch service. Truly unforgettable experience!',
    image: 'https://randomuser.me/api/portraits/men/45.jpg',
  },
  {
    name: 'Rachel & Chris',
    quote: 'We felt supported every step of the way. Highly recommend!',
    image: 'https://randomuser.me/api/portraits/women/22.jpg',
  },
  {
    name: 'Tina & Rob',
    quote: 'Professional, friendly, and so helpful. Made everything so easy.',
    image: 'https://randomuser.me/api/portraits/men/32.jpg',
  },
];
 


const StatCard = ({ icon: Icon, target, label, color }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (isInView) {
      let start = 0;
      const end = parseInt(target.replace('+', ''));
      const duration = 5000;
      const step = end / (duration / 10);

      const counter = setInterval(() => {
        start += step;
        if (start >= end) {
          clearInterval(counter);
          start = end;
        }
        setCount(Math.floor(start));
      }, 10);

      return () => clearInterval(counter);
    }
  }, [isInView, target]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      viewport={{ once: true }}
    >
      <div className={`p-3 bg-${color}-100 rounded-full w-fit mx-auto mb-4`}>
        <Icon className={`h-8 w-8 text-${color}-600`} />
      </div>
      <h3 className="text-3xl font-bold text-gray-900">{count}+</h3>
      <p className="text-gray-600">{label}</p>
    </motion.div>
  );
};

function About() {


   useEffect(() => {
  window.scrollTo({
    top: 0,
    left: 0,
    behavior: 'instant', // or 'smooth' if you want smooth scroll
  });
}, []);


  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 overflow-hidden">
      <div className="relative bg-rose-400 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: -40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-5xl font-philosopher text-white mb-4">About Us</h1>
          <p className="text-lg font-poppins text-white max-w-3xl mx-auto">
            Creating magical moments and unforgettable   celebrations  <br /> for over a decade
          </p>
        </motion.div>
      </div>

      <div className="py-20">
        <div className="max-w-7xl mx-auto px-4 grid lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-5xl font-philosopher mb-6">Our Story</h2>
            <p className="mb-3 text-lg font-poppins text-gray-600">
              Since 2010, we’ve been dedicated to making dreams come true by connecting couples with the perfect wedding venues.
            </p>
            <p className="mb-3 text-lg font-poppins text-gray-600">
              We go above and beyond to ensure every detail is perfect, from initial venue selection to final celebration.
            </p>
            <p className="text-lg font-poppins text-gray-600">
              Our experienced team provides personalized service and expert guidance at every step.
            </p>
          </motion.div>

          <motion.img
            src="https://images.pexels.com/photos/1729797/pexels-photo-1729797.jpeg?auto=compress&cs=tinysrgb&w=800"
            alt="Wedding celebration"
            className="rounded-lg shadow-xl object-cover w-full max-h-[500px]"
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          />
        </div>
      </div>

      {/* Stats with Counters */}
      <div className="bg-white py-16">
        <div className="max-w-6xl mx-auto grid md:grid-cols-4 gap-12 text-center font-poppins">
          <StatCard icon={Heart} target="5000" label="Weddings Planned" color="rose" />
          <StatCard icon={Users} target="500" label="Partner Venues" color="rose" />
          <StatCard icon={Award} target="50" label="Awards Won" color="rose" />
          <StatCard icon={Calendar} target="14" label="Years Experience" color="rose" />
        </div>
      </div>

      {/* Testimonials */}
      <div className="py-20 bg-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 mb-12 text-center">
          <h2 className="text-3xl font-philosopher mb-4">What Couples Are Saying</h2>
          <p className="text-lg font-poppins text-gray-600">Real love stories, real feedback </p>
        </div>

        <div className="relative overflow-hidden">
          <motion.div
            className="flex w-max space-x-8"
            style={{ animation: 'scroll-x 40s linear infinite' }}
          >
            {[...testimonials, ...testimonials].map((t, idx) => (
              <div
                key={idx}
                className="min-w-[300px] max-w-sm bg-rose-50 p-6 rounded-xl shadow-md text-center flex-shrink-0"
              >
                <Quote className="mx-auto w-8 h-8 text-rose-400 mb-4" />
                <p className="text-gray-700 font-poppins mb-4">"{t.quote}"</p>
                <img
                  src={t.image}
                  alt={t.name}
                  className="w-12 h-12 rounded-full mx-auto mb-2 object-cover"
                />
                <p className="font-philosopher text-lg text-gray-800">{t.name}</p>
              </div>
            ))}
          </motion.div>
        </div>

        <style>{`
          @keyframes scroll-x {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
        `}</style>
      </div>
    </div>
  );
}

export default About;
