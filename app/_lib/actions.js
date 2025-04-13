'use server';

import { auth, signIn, signOut } from './auth';
import { getBookings } from './data-service';
import { supabase } from './supabase';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function updateGuest(formData) {
  const session = await auth();
  if (!session) throw new Error('You must be logged in');

  const national_id = formData.get('national_id');
  const [nationality, country_flag] = formData.get('nationality').split('%');

  if (!/^[a-zA-Z0-9]{6,12}$/.test(national_id))
    throw new Error('Please provide a valid national ID');

  const updateData = { nationality, country_flag, national_id };

  const { data, error } = await supabase
    .from('guests')
    .update(updateData)
    .eq('id', session.user.guest_id);

  if (error) throw new Error('Guest could not be updated');

  revalidatePath('/account/profile');
}

export async function createBooking(bookingData, formData) {
  const session = await auth();
  if (!session) throw new Error('You must be logged in');

  const newBooking = {
    ...bookingData,
    guest_id: session.user.guest_id,
    num_guests: Number(formData.get('num_guests')),
    observation: formData.get('observation').slice(0, 1000),
    extra_price: 0,
    total_price: bookingData.room_price,
    is_paid: false,
    has_breakfast: false,
    status: 'unconfirmed',
  };

  const { error } = await supabase.from('bookings').insert([newBooking]);

  if (error) throw new Error('Booking could not be created');

  revalidatePath(`/rooms/${bookingData.roomId}`);

  redirect('/rooms/thankyou');
}

export async function deleteBooking(booking_id) {
  const session = await auth();
  if (!session) throw new Error('You must be logged in');

  const guestBookings = await getBookings(session.user.guest_id);
  const guestBookingIds = guestBookings.map((booking) => booking.id);

  if (!guestBookingIds.includes(booking_id))
    throw new Error('You are not allowed to delete this booking');

  const { error } = await supabase
    .from('bookings')
    .delete()
    .eq('id', booking_id);

  if (error) throw new Error('Booking could not be deleted');

  revalidatePath('/account/reservations');
}

export async function updateBooking(formData) {
  const booking_id = Number(formData.get('booking_id'));

  // 1) Authentication
  const session = await auth();
  if (!session) throw new Error('You must be logged in');

  // 2) Authorization
  const guestBookings = await getBookings(session.user.guest_id);
  const guestBookingIds = guestBookings.map((booking) => booking.id);

  if (!guestBookingIds.includes(booking_id))
    throw new Error('You are not allowed to update this booking');

  // 3) Building update data
  const updateData = {
    num_guests: Number(formData.get('num_guests')),
    observation: formData.get('observation').slice(0, 1000),
  };

  // 4) Mutation
  const { error } = await supabase
    .from('bookings')
    .update(updateData)
    .eq('id', booking_id)
    .select()
    .single();

  // 5) Error handling
  if (error) throw new Error('Booking could not be updated');

  // 6) Revalidation
  revalidatePath(`/account/reservations/edit/${booking_id}`);
  revalidatePath('/account/reservations');

  // 7) Redirecting
  redirect('/account/reservations');
}

export async function signInAction() {
  await signIn('google', { redirectTo: '/account' });
}

export async function signOutAction() {
  await signOut({ redirectTo: '/' });
}
