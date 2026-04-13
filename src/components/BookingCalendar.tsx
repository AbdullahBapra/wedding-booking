import React, { useEffect, useState } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

const API = import.meta.env.VITE_API_URL;

interface BookingCalendarProps {
  listingId: number;
  isVendor: boolean;
  token?: string;
  notAvailableDates: string[];
}

export default function BookingCalendar({ listingId, isVendor, token, notAvailableDates }: BookingCalendarProps) {
  const [bookedDates, setBookedDates] = useState<Date[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // Fetch booked dates
  useEffect(() => {
    fetch(`${API}/api/listings/${listingId}/bookings`)
      .then(res => res.json())
      .then(data => {
        setBookedDates(data.bookings.map((b: any) => new Date(b.event_date)));
      });
  }, [listingId]);

  // Disable booked + notAvailableDates
  const disabledDates = [
    ...bookedDates,
    ...(notAvailableDates || []).map(d => new Date(d))
  ];

  const tileDisabled = ({ date }: { date: Date }) =>
    disabledDates.some(d => d.toDateString() === date.toDateString());

  const handleDayClick = (date: Date) => {
    const isDisabled = disabledDates.some(d => d.toDateString() === date.toDateString());
    if (!isDisabled) {
      alert("✅ Available");
      setSelectedDate(date);
    }
  };

  // Add Tailwind classes for each tile
  const tileClassName = ({ date, view }: { date: Date; view: string }) => {
    if (view !== 'month') return '';
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const isToday = date.toDateString() === today.toDateString();
    const isDisabled = disabledDates.some(d => d.toDateString() === date.toDateString());
    const isSelected = selectedDate && date.toDateString() === selectedDate.toDateString();

    let classes = 'rounded-lg text-center font-poppins';

    if (isToday) classes += ' bg-rose-500 font-bold text-white';
    if (isDisabled) classes += ' bg-rose-300 text-white cursor-not-allowed';
    if (isSelected) classes += ' bg-rose-300 text-white';

    return classes;
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg border border-rose-100 mt-6">
      <h2 className="w-full bg-rose-600 text-xl text-white py-3 rounded-md flex items-center justify-center space-x-2 mb-2">
        Check Availability
      </h2>

      <p className="text-gray-700 mb-4 text-lg">Select your event date</p>

      <Calendar
        onClickDay={handleDayClick}
        value={selectedDate}
        tileDisabled={tileDisabled}
        tileClassName={tileClassName}
        className="w-full font-poppins"
      />
    </div>
  );
}
