'use client';

import ReservationCard from './ReservationCard';
import { deleteBooking } from '../_lib/actions';

import { useOptimistic } from 'react';

function ReservationList({ bookings }) {
  const [optimisticBookings, optimisticDelete] = useOptimistic(
    bookings,
    (curBookings, booking_id) => {
      return curBookings.filter((booking) => booking.id !== booking_id);
    }
  );

  async function handleDelete(booking_id) {
    optimisticDelete(booking_id);
    await deleteBooking(booking_id);
  }

  return (
    <ul className="space-y-6">
      {optimisticBookings.map((booking) => (
        <ReservationCard
          booking={booking}
          onDelete={handleDelete}
          key={booking.id}
        />
      ))}
    </ul>
  );
}

export default ReservationList;
