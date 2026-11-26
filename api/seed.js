import bcrypt from "bcryptjs";
import { pool } from "./utils/db.js";

const PHOTOS = [
  "https://images.unsplash.com/photo-1518091043644-c1d4457512c6?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1575361204480-aadea25e6e68?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1551958219-acbc608c6377?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1459865264687-595d652de67e?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1556056504-5c7696c4c28d?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1560272564-c83b66b1ad12?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1489944440615-453fc2b6a9a9?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1511886929837-354d827aae26?auto=format&fit=crop&w=1000&q=80",
];

function pickPhotos(startIndex) {
  return [
    PHOTOS[startIndex % PHOTOS.length],
    PHOTOS[(startIndex + 1) % PHOTOS.length],
    PHOTOS[(startIndex + 2) % PHOTOS.length],
    PHOTOS[(startIndex + 3) % PHOTOS.length],
  ];
}

function localDateOffset(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const CLIENTS = [
  { username: "arjun", email: "arjun@turfbook.in", approved: true },
  { username: "rohan", email: "rohan@turfbook.in", approved: true },
  { username: "vikram", email: "vikram@turfbook.in", approved: true },
  { username: "karthik", email: "karthik@turfbook.in", approved: true },
  { username: "sneha", email: "sneha@turfbook.in", approved: true },
  { username: "aditya", email: "aditya@turfbook.in", approved: true },
  { username: "meera", email: "meera@turfbook.in", approved: true },
  { username: "siddharth", email: "siddharth@turfbook.in", approved: true },
  { username: "nithin", email: "nithin@turfbook.in", approved: true },
  { username: "pradeep", email: "pradeep@turfbook.in", approved: true },
  { username: "kiran", email: "kiran@turfbook.in", approved: false },
  { username: "rahul", email: "rahul@turfbook.in", approved: false },
];

const USERS = [
  { username: "ananya", email: "ananya@turfbook.in", phone: "9845011223" },
  { username: "dev", email: "dev@turfbook.in", phone: "9845022334" },
  { username: "varun", email: "varun@turfbook.in", phone: "9845033445" },
  { username: "sam", email: "sam@turfbook.in", phone: "9845044556" },
];

const TURFS = [
  {
    owner: "arjun",
    name: "Koramangala Kickoff Arena",
    city: "Koramangala, Bangalore",
    address: "80 Feet Road, 4th Block, Koramangala",
    hourly_rate: 1600,
    open_time: "06:00:00",
    close_time: "23:00:00",
    rating: 4.9,
    description:
      "FIFA-grade 50mm artificial grass 7-a-side football turf with LED floodlights, dugouts, shower rooms, and cafe seating.",
  },
  {
    owner: "arjun",
    name: "Koramangala Rooftop 5s",
    city: "Koramangala, Bangalore",
    address: "100 Feet Road, 6th Block, Koramangala",
    hourly_rate: 1300,
    open_time: "06:00:00",
    close_time: "24:00:00",
    rating: 4.7,
    description:
      "Caged rooftop 5v5 arena ideal for late-night matches with crisp floodlighting, bibs, and chilled drinking water.",
  },
  {
    owner: "rohan",
    name: "Indiranagar Loft Turf",
    city: "Indiranagar, Bangalore",
    address: "12th Main Road, HAL 2nd Stage, Indiranagar",
    hourly_rate: 1800,
    open_time: "06:00:00",
    close_time: "23:00:00",
    rating: 4.8,
    description:
      "Premium shock-padded 6v6 turf steps from Indiranagar Metro, complete with locker rooms, parking, and match-ball rentals.",
  },
  {
    owner: "vikram",
    name: "HSR Sector 2 Football Hub",
    city: "HSR Layout, Bangalore",
    address: "27th Main Road, Sector 2, HSR Layout",
    hourly_rate: 1400,
    open_time: "05:00:00",
    close_time: "23:00:00",
    rating: 4.7,
    description:
      "Spacious dual-format 5v5 and 7v7 pitch in HSR Layout featuring anti-glare stadium lights and covered spectator gallery.",
  },
  {
    owner: "karthik",
    name: "Whitefield Turf Park",
    city: "Whitefield, Bangalore",
    address: "ITPL Main Road, Brookefield, Whitefield",
    hourly_rate: 1500,
    open_time: "06:00:00",
    close_time: "23:00:00",
    rating: 4.6,
    description:
      "Corporate-friendly 7-a-side sports turf near ITPL with ample two- and four-wheeler parking, refreshments, and first-aid kit.",
  },
  {
    owner: "sneha",
    name: "Jayanagar Green Pitch",
    city: "Jayanagar, Bangalore",
    address: "11th Main, 4th T Block, Jayanagar",
    hourly_rate: 1200,
    open_time: "06:00:00",
    close_time: "22:00:00",
    rating: 4.8,
    description:
      "Tree-lined South Bangalore turf offering high-density turf blades, clean washrooms, and dedicated goalkeeper warm-up zone.",
  },
  {
    owner: "aditya",
    name: "Marathahalli Striker Arena",
    city: "Marathahalli, Bangalore",
    address: "Outer Ring Road, Near Kala Mandir, Marathahalli",
    hourly_rate: 1350,
    open_time: "06:00:00",
    close_time: "24:00:00",
    rating: 4.5,
    description:
      "All-weather drained turf along ORR built for intense evening 6v6 leagues and weekend corporate tournaments.",
  },
  {
    owner: "meera",
    name: "Bellandur Lakeside Turf",
    city: "Bellandur, Bangalore",
    address: "Sarjapur-ORR Junction, Bellandur",
    hourly_rate: 1450,
    open_time: "06:00:00",
    close_time: "23:00:00",
    rating: 4.6,
    description:
      "Breezy open-air 7v7 football turf near Ecospace with digital scoreboard, turf boots on rent, and shaded dugout.",
  },
  {
    owner: "siddharth",
    name: "JP Nagar 7v7 Ground",
    city: "JP Nagar, Bangalore",
    address: "24th Main Road, Phase 5, JP Nagar",
    hourly_rate: 1250,
    open_time: "06:00:00",
    close_time: "23:00:00",
    rating: 4.7,
    description:
      "Tournament-ready 7v7 ground with soft-infill rubber crumb, bright floodlights, and convenient metro connectivity.",
  },
  {
    owner: "nithin",
    name: "E-City Pro Pitch",
    city: "Electronic City, Bangalore",
    address: "Neeladri Road, Phase 1, Electronic City",
    hourly_rate: 1100,
    open_time: "05:00:00",
    close_time: "23:00:00",
    rating: 4.4,
    description:
      "Value-packed 6-a-side synthetic grass pitch in Electronic City Phase 1 with free bibs, water station, and ample parking.",
  },
  {
    owner: "pradeep",
    name: "Hebbal Skyline Turf",
    city: "Hebbal, Bangalore",
    address: "Bellary Road, Near Manyata Tech Park, Hebbal",
    hourly_rate: 1500,
    open_time: "06:00:00",
    close_time: "23:00:00",
    rating: 4.6,
    description:
      "Modern North Bangalore arena minutes from Manyata Tech Park with pro-grade lighting and cushioned knee-safe turf.",
  },
  {
    owner: "kiran",
    name: "Yelahanka United Arena",
    city: "Yelahanka, Bangalore",
    address: "Major Unnikrishnan Road, Yelahanka New Town",
    hourly_rate: 1000,
    open_time: "06:00:00",
    close_time: "22:00:00",
    rating: 4.5,
    description:
      "Spacious neighborhood turf in Yelahanka New Town welcoming academy sessions, 5v5 pickups, and weekend friendly fixtures.",
  },
  {
    owner: "rahul",
    name: "Malleshwaram Heritage Turf",
    city: "Malleshwaram, Bangalore",
    address: "Sampige Road, 15th Cross, Malleshwaram",
    hourly_rate: 1400,
    open_time: "06:00:00",
    close_time: "22:00:00",
    rating: 4.7,
    description:
      "Central-west Bangalore football pitch with pristine artificial grass, clean changing rooms, and easy access from Orion Mall.",
  },
];

async function seed() {
  const clientMap = new Map();
  for (const c of CLIENTS) {
    const hash = bcrypt.hashSync(`${c.username}123`, 10);
    const res = await pool.query(
      `INSERT INTO clients (username, email, password, role_id, approved, approved_at)
       VALUES ($1, $2, $3, 2, $4, CASE WHEN $4 THEN NOW() ELSE NULL END)
       RETURNING id, username`,
      [c.username, c.email, hash, c.approved]
    );
    clientMap.set(c.username, res.rows[0].id);
  }

  const userMap = new Map();
  for (const u of USERS) {
    const hash = bcrypt.hashSync(`${u.username}123`, 10);
    const res = await pool.query(
      `INSERT INTO users (username, email, phone, password, role_id)
       VALUES ($1, $2, $3, $4, 3)
       RETURNING id, username`,
      [u.username, u.email, u.phone, hash]
    );
    userMap.set(u.username, res.rows[0].id);
  }

  const turfIds = [];
  for (let i = 0; i < TURFS.length; i++) {
    const t = TURFS[i];
    const clientId = clientMap.get(t.owner);
    const images = pickPhotos(i);
    const res = await pool.query(
      `INSERT INTO turfs (client_id, name, description, address, city, hourly_rate, open_time, close_time, rating, images, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7::time, $8::time, $9, $10, true)
       RETURNING id, name, client_id`,
      [
        clientId,
        t.name,
        t.description,
        t.address,
        t.city,
        t.hourly_rate,
        t.open_time,
        t.close_time,
        t.rating,
        images,
      ]
    );
    turfIds.push(res.rows[0]);
  }

  const today = localDateOffset(0);
  const tomorrow = localDateOffset(1);
  const dayAfter = localDateOffset(2);

  const sampleBookings = [
    { turfIdx: 0, user: "ananya", date: today, start: "19:00:00", end: "20:00:00", type: "online" },
    { turfIdx: 0, user: "dev", date: today, start: "20:00:00", end: "21:00:00", type: "online" },
    { turfIdx: 0, customer: "Karthik Group (Walk-in)", date: tomorrow, start: "21:00:00", end: "22:00:00", type: "offline" },
    { turfIdx: 1, user: "varun", date: tomorrow, start: "18:00:00", end: "19:00:00", type: "online" },
    { turfIdx: 2, user: "sam", date: today, start: "20:00:00", end: "21:00:00", type: "online" },
    { turfIdx: 2, customer: "Indiranagar FC (Walk-in)", date: tomorrow, start: "19:00:00", end: "20:00:00", type: "offline" },
    { turfIdx: 3, user: "ananya", date: dayAfter, start: "17:00:00", end: "18:00:00", type: "online" },
    { turfIdx: 4, user: "dev", date: tomorrow, start: "20:00:00", end: "21:00:00", type: "online" },
    { turfIdx: 5, customer: "South End Strikers (Walk-in)", date: today, start: "18:00:00", end: "19:00:00", type: "offline" },
  ];

  for (const b of sampleBookings) {
    const turf = turfIds[b.turfIdx];
    if (!turf) continue;
    const isOnline = b.type === "online";
    const userId = isOnline ? userMap.get(b.user) : null;
    const username = isOnline ? b.user : b.customer;
    await pool.query(
      `INSERT INTO bookings (turf_id, user_id, username, booking_date, start_time, end_time, status, booking_type)
       VALUES ($1, $2, $3, $4::date, $5::time, $6::time, 'confirmed', $7)`,
      [turf.id, userId, username, b.date, b.start, b.end, b.type]
    );
  }

  console.log(`Seeded ${CLIENTS.length} clients, ${USERS.length} users, ${TURFS.length} Bangalore turfs, and ${sampleBookings.length} bookings.`);
}

seed()
  .then(async () => {
    await pool.end();
    process.exit(0);
  })
  .catch(async (err) => {
    console.error("Seed error:", err);
    await pool.end();
    process.exit(1);
  });
