import { unstable_noStore as noStore } from 'next/cache';

import RoomCard from '@/app/_components/RoomCard';
import {getRooms} from '../_lib/data-service'

async function RoomList({ filter }) {
  // noStore();

  const rooms = await getRooms();

  console.log(rooms, "inside room list")

  if (!rooms.length) return null;

  let displayedRooms;
  if (filter === 'all') displayedRooms = rooms;
  if (filter === 'small')
    displayedRooms = rooms.filter((room) => room.max_capacity <= 3);
  if (filter === 'medium')
    displayedRooms = rooms.filter(
      (room) => room.max_capacity >= 4 && room.max_capacity <= 7
    );
  if (filter === 'large')
    displayedRooms = rooms.filter((room) => room.max_capacity >= 8);

  console.log(displayedRooms, "lets display this")

  return (
    <div className="grid sm:grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 xl:gap-14">

    {
      displayedRooms.map((room) => (
           <RoomCard room={room} key={room.id} />
      ))
    }
      {/* {displayedRooms.map((room) => (
        <RoomCard room={room} key={room.id} />
      ))} */}
    </div>
  );
}

export default RoomList;
