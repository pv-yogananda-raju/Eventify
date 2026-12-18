import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { Types } from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../config/db';
import { Attendance } from '../models/Attendance';
import { Category } from '../models/Category';
import { Event } from '../models/Event';
import { Feedback } from '../models/Feedback';
import { Notification } from '../models/Notification';
import { Payment } from '../models/Payment';
import { Registration } from '../models/Registration';
import { Ticket } from '../models/Ticket';
import { User } from '../models/User';
import { Wishlist } from '../models/Wishlist';
import { signQrToken } from '../utils/qrToken';

export async function seedDatabase(clearExisting = true) {
  if (clearExisting) {
    await Promise.all([
      Attendance.deleteMany({}),
      Feedback.deleteMany({}),
      Wishlist.deleteMany({}),
      Notification.deleteMany({}),
      Payment.deleteMany({}),
      Ticket.deleteMany({}),
      Registration.deleteMany({}),
      Event.deleteMany({}),
      Category.deleteMany({}),
      User.deleteMany({}),
    ]);
  }

  const adminPass = await bcrypt.hash('Admin@123', 10);
  const orgPass = await bcrypt.hash('Organizer@123', 10);
  const partPass = await bcrypt.hash('Participant@123', 10);

  const [admin, org1, org2, p1, p2, p3, p4, p5] = await User.insertMany([
    {
      name: 'System Administrator',
      email: 'admin@eventify.in',
      passwordHash: adminPass,
      role: 'admin',
      phone: '+91 98450 11111',
      organizationName: 'Eventify Platform',
      status: 'active',
    },
    {
      name: 'Aarav Sharma',
      email: 'aarav@techsummit.in',
      passwordHash: orgPass,
      role: 'organizer',
      phone: '+91 98450 22222',
      organizationName: 'TechPulse India',
      bio: 'Curating flagship developer conferences and hackathons across South India.',
      status: 'active',
    },
    {
      name: 'Priya Nair',
      email: 'priya@culturehub.in',
      passwordHash: orgPass,
      role: 'organizer',
      phone: '+91 98200 33333',
      organizationName: 'CultureHub Collective',
      bio: 'Producing music festivals, design workshops, and cultural showcases.',
      status: 'active',
    },
    {
      name: 'Rohit Verma',
      email: 'rohit@student.in',
      passwordHash: partPass,
      role: 'participant',
      phone: '+91 99001 44444',
      status: 'active',
    },
    {
      name: 'Preetham Rao',
      email: 'preetham@student.in',
      passwordHash: partPass,
      role: 'participant',
      phone: '+91 99001 55555',
      status: 'active',
    },
    {
      name: 'Ananya Iyer',
      email: 'ananya@dev.in',
      passwordHash: partPass,
      role: 'participant',
      phone: '+91 99001 66666',
      status: 'active',
    },
    {
      name: 'Vikram Menon',
      email: 'vikram@design.in',
      passwordHash: partPass,
      role: 'participant',
      phone: '+91 99001 77777',
      status: 'active',
    },
    {
      name: 'Meera Krishnan',
      email: 'meera@cloud.in',
      passwordHash: partPass,
      role: 'participant',
      phone: '+91 99001 88888',
      status: 'active',
    },
  ]);

  const categories = await Category.insertMany([
    { name: 'Technology', slug: 'technology', icon: 'Cpu', color: '#4F46E5', description: 'Tech conferences, AI & cloud summits' },
    { name: 'Education', slug: 'education', icon: 'GraduationCap', color: '#0EA5E9', description: 'Academic seminars, career fairs & lectures' },
    { name: 'Workshops', slug: 'workshops', icon: 'Wrench', color: '#8B5CF6', description: 'Hands-on bootcamps & skill labs' },
    { name: 'Hackathons', slug: 'hackathons', icon: 'Code2', color: '#10B981', description: '24-hour & 48-hour coding competitions' },
    { name: 'Cultural', slug: 'cultural', icon: 'Sparkles', color: '#F59E0B', description: 'Art exhibitions, theatre & heritage fests' },
    { name: 'Music', slug: 'music', icon: 'Music', color: '#EC4899', description: 'Live concerts, indie nights & festivals' },
    { name: 'Sports', slug: 'sports', icon: 'Trophy', color: '#EF4444', description: 'Marathons, esports & university tournaments' },
    { name: 'Business', slug: 'business', icon: 'Briefcase', color: '#14B8A6', description: 'Startup pitch days, leadership & networking' },
  ]);

  const catMap = Object.fromEntries(categories.map((c) => [c.slug, c._id]));

  const daysFromNow = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d;
  };

  const sampleEvents = await Event.insertMany([
    {
      title: 'Bengaluru AI & Cloud Developer Summit 2027',
      slug: 'bengaluru-ai-cloud-summit',
      description:
        'Join 1,500+ engineers, architects, and AI researchers in Bengaluru for a full-day deep dive into generative AI systems, Kubernetes at scale, and modern full-stack engineering.',
      category: catMap['technology'],
      organizer: org1._id,
      organizerName: 'TechPulse India',
      bannerUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
      eventDate: daysFromNow(18),
      startTime: '09:30',
      endTime: '18:00',
      registrationCloseDate: daysFromNow(16),
      venueName: 'NIMHANS Convention Centre',
      address: 'Hosur Road, Lakkasandra',
      city: 'Bengaluru',
      mode: 'offline',
      capacity: 400,
      ticketTypes: [
        { name: 'General', price: 499, totalQuantity: 250, soldQuantity: 2, description: 'Full conference access & lunch' },
        { name: 'VIP', price: 1499, totalQuantity: 150, soldQuantity: 1, description: 'Front-row seating, speaker lounge & swag kit' },
      ],
      status: 'published',
      isFeatured: true,
    },
    {
      title: 'HackHyderabad 48-Hour National Hackathon',
      slug: 'hack-hyderabad-national',
      description:
        'Build innovative solutions in FinTech, HealthTech, and Sustainability. Compete for ₹5,00,000 in prizes, mentorship from industry leaders, and fast-track internships.',
      category: catMap['hackathons'],
      organizer: org1._id,
      organizerName: 'TechPulse India',
      bannerUrl: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
      eventDate: daysFromNow(25),
      startTime: '08:00',
      endTime: '20:00',
      registrationCloseDate: daysFromNow(22),
      venueName: 'T-Hub Phase 2',
      address: 'Knowledge City, Raidurgam',
      city: 'Hyderabad',
      mode: 'offline',
      capacity: 300,
      ticketTypes: [
        { name: 'Free', price: 0, totalQuantity: 300, soldQuantity: 2, description: 'Free entry for shortlisted student teams' },
      ],
      status: 'published',
      isFeatured: true,
    },
    {
      title: 'Mumbai Indie Music & Arts Festival',
      slug: 'mumbai-indie-music-arts',
      description:
        'An unforgettable evening celebrating India’s finest indie bands, acoustic performers, and contemporary visual artists under the open sky.',
      category: catMap['music'],
      organizer: org2._id,
      organizerName: 'CultureHub Collective',
      bannerUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1200&q=80',
      eventDate: daysFromNow(12),
      startTime: '17:00',
      endTime: '23:00',
      registrationCloseDate: daysFromNow(11),
      venueName: 'Jio World Garden',
      address: 'Bandra Kurla Complex',
      city: 'Mumbai',
      mode: 'offline',
      capacity: 500,
      ticketTypes: [
        { name: 'Standard', price: 799, totalQuantity: 350, soldQuantity: 1, description: 'General standing arena access' },
        { name: 'Premium', price: 1999, totalQuantity: 150, soldQuantity: 0, description: 'Elevated deck view & complimentary refreshments' },
      ],
      status: 'published',
      isFeatured: true,
    },
    {
      title: 'Full-Stack Angular & Node.js Bootcamp',
      slug: 'fullstack-angular-node-bootcamp',
      description:
        'Hands-on weekend workshop covering TypeScript, Angular standalone components, Express REST APIs, and MongoDB aggregation pipelines.',
      category: catMap['workshops'],
      organizer: org1._id,
      organizerName: 'TechPulse India',
      bannerUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80',
      eventDate: daysFromNow(9),
      startTime: '10:00',
      endTime: '17:00',
      registrationCloseDate: daysFromNow(8),
      venueName: 'IIT Madras Research Park',
      address: 'Kanagam Road, Taramani',
      city: 'Chennai',
      mode: 'hybrid',
      onlineLink: 'https://meet.eventify.in/angular-bootcamp',
      capacity: 120,
      ticketTypes: [
        { name: 'General', price: 299, totalQuantity: 80, soldQuantity: 1, description: 'In-person lab seat + certificate' },
        { name: 'Free', price: 0, totalQuantity: 40, soldQuantity: 0, description: 'Online livestream pass' },
      ],
      status: 'published',
      isFeatured: false,
    },
    {
      title: 'Delhi Startup Founders & Pitch Conclave',
      slug: 'delhi-startup-pitch-conclave',
      description:
        'Connect with early-stage angel investors, SaaS founders, and product leaders. Features live pitch sessions and fireside chats.',
      category: catMap['business'],
      organizer: org2._id,
      organizerName: 'CultureHub Collective',
      bannerUrl: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&q=80',
      eventDate: daysFromNow(30),
      startTime: '10:00',
      endTime: '18:30',
      registrationCloseDate: daysFromNow(28),
      venueName: 'India Habitat Centre',
      address: 'Lodhi Road',
      city: 'Delhi',
      mode: 'offline',
      capacity: 250,
      ticketTypes: [
        { name: 'Standard', price: 599, totalQuantity: 200, soldQuantity: 0, description: 'Conference pass & networking lunch' },
        { name: 'VIP', price: 2499, totalQuantity: 50, soldQuantity: 0, description: 'Investor dinner & 1-on-1 pitch slot' },
      ],
      status: 'published',
      isFeatured: true,
    },
    {
      title: 'National Engineering Career & Higher Studies Fair',
      slug: 'engineering-career-fair-bengaluru',
      description:
        'Meet university representatives, tech recruiters, and career mentors. Resume review booths and mock interviews included.',
      category: catMap['education'],
      organizer: org1._id,
      organizerName: 'TechPulse India',
      bannerUrl: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=80',
      eventDate: daysFromNow(15),
      startTime: '09:00',
      endTime: '16:00',
      registrationCloseDate: daysFromNow(14),
      venueName: 'Palace Grounds',
      address: 'Jayamahal Main Road',
      city: 'Bengaluru',
      mode: 'offline',
      capacity: 600,
      ticketTypes: [
        { name: 'Free', price: 0, totalQuantity: 600, soldQuantity: 0, description: 'Free entry with valid student ID' },
      ],
      status: 'published',
      isFeatured: false,
    },
    {
      title: 'Chennai Classical & Contemporary Cultural Fest',
      slug: 'chennai-cultural-fest',
      description:
        'A vibrant celebration of classical dance, folk theatre, handicraft stalls, and South Indian culinary heritage.',
      category: catMap['cultural'],
      organizer: org2._id,
      organizerName: 'CultureHub Collective',
      bannerUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
      eventDate: daysFromNow(21),
      startTime: '16:00',
      endTime: '22:00',
      registrationCloseDate: daysFromNow(20),
      venueName: 'Kalakshetra Foundation',
      address: 'Thiruvanmiyur',
      city: 'Chennai',
      mode: 'offline',
      capacity: 350,
      ticketTypes: [
        { name: 'General', price: 250, totalQuantity: 250, soldQuantity: 0, description: 'Auditorium seating' },
        { name: 'Premium', price: 750, totalQuantity: 100, soldQuantity: 0, description: 'Reserved front rows' },
      ],
      status: 'published',
      isFeatured: false,
    },
    {
      title: 'Hyderabad Midnight 10K Tech Run',
      slug: 'hyderabad-midnight-10k-run',
      description:
        'Run through the illuminated IT corridor of HITEC City with fellow fitness enthusiasts, live DJs, and finisher medals.',
      category: catMap['sports'],
      organizer: org2._id,
      organizerName: 'CultureHub Collective',
      bannerUrl: 'https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?auto=format&fit=crop&w=1200&q=80',
      eventDate: daysFromNow(35),
      startTime: '05:30',
      endTime: '09:30',
      registrationCloseDate: daysFromNow(32),
      venueName: 'Mindspace Cyberabad',
      address: 'Madhapur',
      city: 'Hyderabad',
      mode: 'offline',
      capacity: 800,
      ticketTypes: [
        { name: 'Standard', price: 650, totalQuantity: 800, soldQuantity: 0, description: 'Includes timing chip, tee & breakfast' },
      ],
      status: 'published',
      isFeatured: false,
    },
    {
      title: 'UI/UX Design Systems Masterclass',
      slug: 'ui-ux-design-systems-mumbai',
      description:
        'Learn how teams at Linear and Stripe build scalable component libraries, design tokens, and accessible interfaces.',
      category: catMap['workshops'],
      organizer: org2._id,
      organizerName: 'CultureHub Collective',
      bannerUrl: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=80',
      eventDate: daysFromNow(27),
      startTime: '11:00',
      endTime: '16:30',
      registrationCloseDate: daysFromNow(25),
      venueName: 'WeWork BKC',
      address: 'Enam Sambhav, Bandra East',
      city: 'Mumbai',
      mode: 'offline',
      capacity: 80,
      ticketTypes: [
        { name: 'General', price: 899, totalQuantity: 80, soldQuantity: 0, description: 'Workshop kit & Figma templates included' },
      ],
      status: 'published',
      isFeatured: false,
    },
    {
      title: 'Cloud Native & DevOps India Meetup (Completed)',
      slug: 'cloud-native-devops-meetup-past',
      description:
        'Deep dive into container security, observability with OpenTelemetry, and zero-downtime deployments.',
      category: catMap['technology'],
      organizer: org1._id,
      organizerName: 'TechPulse India',
      bannerUrl: 'https://images.unsplash.com/photo-1591115765373-5207764f72e7?auto=format&fit=crop&w=1200&q=80',
      eventDate: daysFromNow(-10),
      startTime: '10:00',
      endTime: '16:00',
      registrationCloseDate: daysFromNow(-12),
      venueName: 'Microsoft Reactor',
      address: 'Lavelle Road',
      city: 'Bengaluru',
      mode: 'offline',
      capacity: 150,
      ticketTypes: [
        { name: 'Free', price: 0, totalQuantity: 150, soldQuantity: 2, description: 'Community pass' },
      ],
      status: 'completed',
      isFeatured: false,
    },
    {
      title: 'Acoustic Sunset Sessions — Delhi (Completed)',
      slug: 'acoustic-sunset-sessions-delhi-past',
      description:
        'An intimate acoustic music gathering featuring emerging singer-songwriters from North India.',
      category: catMap['music'],
      organizer: org2._id,
      organizerName: 'CultureHub Collective',
      bannerUrl: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1200&q=80',
      eventDate: daysFromNow(-5),
      startTime: '17:30',
      endTime: '21:30',
      registrationCloseDate: daysFromNow(-7),
      venueName: 'Sunder Nursery Amphitheatre',
      address: 'Nizamuddin',
      city: 'Delhi',
      mode: 'offline',
      capacity: 200,
      ticketTypes: [
        { name: 'General', price: 399, totalQuantity: 200, soldQuantity: 1, description: 'Lawn seating' },
      ],
      status: 'completed',
      isFeatured: false,
    },
    {
      title: 'Quantum Computing & Cryptography Symposium',
      slug: 'quantum-computing-symposium-pending',
      description:
        'Academic and industry symposium exploring post-quantum cryptography and quantum algorithms.',
      category: catMap['education'],
      organizer: org1._id,
      organizerName: 'TechPulse India',
      bannerUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
      eventDate: daysFromNow(40),
      startTime: '09:30',
      endTime: '17:00',
      registrationCloseDate: daysFromNow(37),
      venueName: 'IISc J.N. Tata Auditorium',
      address: 'CV Raman Road',
      city: 'Bengaluru',
      mode: 'offline',
      capacity: 250,
      ticketTypes: [
        { name: 'Standard', price: 350, totalQuantity: 250, soldQuantity: 0, description: 'Symposium pass' },
      ],
      status: 'pending_approval',
      isFeatured: false,
    },
    {
      title: 'Open Source Contributors Sprint (Draft)',
      slug: 'open-source-sprint-draft',
      description:
        'Collaborative sprint for students to make their first pull requests to popular open-source repositories.',
      category: catMap['hackathons'],
      organizer: org1._id,
      organizerName: 'TechPulse India',
      bannerUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
      eventDate: daysFromNow(45),
      startTime: '10:00',
      endTime: '18:00',
      registrationCloseDate: daysFromNow(43),
      venueName: 'IIIT Hyderabad',
      address: 'Gachibowli',
      city: 'Hyderabad',
      mode: 'offline',
      capacity: 100,
      ticketTypes: [
        { name: 'Free', price: 0, totalQuantity: 100, soldQuantity: 0, description: 'Open to all students' },
      ],
      status: 'draft',
      isFeatured: false,
    },
  ]);

  const [ev1, ev2, ev3, ev4, , , , , , evPast1, evPast2] = sampleEvents;

  const createSampleBooking = async (
    participant: typeof p1,
    ev: typeof ev1,
    ticketIndex: number,
    qty: number,
    markUsed = false
  ) => {
    const tt = ev.ticketTypes[ticketIndex] as unknown as {
      _id: Types.ObjectId;
      name: string;
      price: number;
    };
    const ref = `EVT-${crypto.randomBytes(2).toString('hex').toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const reg = await Registration.create({
      bookingReference: ref,
      event: ev._id,
      participant: participant._id,
      ticketTypeId: tt._id,
      ticketTypeName: tt.name,
      quantity: qty,
      unitPrice: tt.price,
      totalAmount: tt.price * qty,
      attendeeName: participant.name,
      attendeeEmail: participant.email,
      attendeePhone: participant.phone,
      status: 'confirmed',
    });

    await Payment.create({
      registration: reg._id,
      participant: participant._id,
      event: ev._id,
      amount: tt.price * qty,
      currency: 'INR',
      method: tt.price === 0 ? 'free' : 'simulated_upi',
      transactionId: `TXN-${crypto.randomBytes(5).toString('hex').toUpperCase()}`,
      status: 'completed',
    });

    for (let i = 0; i < qty; i++) {
      const ticketCode = `TKT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      const qrToken = signQrToken({
        ticketCode,
        eventId: ev._id.toString(),
        registrationId: reg._id.toString(),
      });
      const ticket = await Ticket.create({
        ticketCode,
        qrToken,
        registration: reg._id,
        event: ev._id,
        participant: participant._id,
        ticketTypeName: tt.name,
        holderName: participant.name,
        status: markUsed ? 'used' : 'valid',
      });

      if (markUsed) {
        await Attendance.create({
          event: ev._id,
          ticket: ticket._id,
          participant: participant._id,
          checkedInBy: org1._id,
          method: 'qr_scan',
        });
      }
    }
    return reg;
  };

  await createSampleBooking(p1, ev1, 0, 2, false);
  await createSampleBooking(p2, ev1, 1, 1, false);
  await createSampleBooking(p1, ev2, 0, 1, false);
  await createSampleBooking(p3, ev2, 0, 1, false);
  await createSampleBooking(p4, ev3, 0, 1, false);
  await createSampleBooking(p5, ev4, 0, 1, false);
  await createSampleBooking(p1, evPast1, 0, 1, true);
  await createSampleBooking(p2, evPast1, 0, 1, true);
  await createSampleBooking(p4, evPast2, 0, 1, true);

  await Wishlist.insertMany([
    { participant: p1._id, event: ev3._id },
    { participant: p1._id, event: ev4._id },
    { participant: p2._id, event: ev2._id },
  ]);

  await Feedback.insertMany([
    {
      event: evPast1._id,
      participant: p1._id,
      overallRating: 5,
      organizationRating: 5,
      venueRating: 4,
      comments: 'Fantastic sessions on Kubernetes and OpenTelemetry! Very well organized.',
    },
    {
      event: evPast1._id,
      participant: p2._id,
      overallRating: 4,
      organizationRating: 5,
      venueRating: 4,
      comments: 'Great networking and practical demos. Looking forward to the next meetup.',
    },
    {
      event: evPast2._id,
      participant: p4._id,
      overallRating: 5,
      organizationRating: 4,
      venueRating: 5,
      comments: 'Magical evening at Sunder Nursery. Sound quality was top-notch.',
    },
  ]);

  await Notification.insertMany([
    {
      user: p1._id,
      title: 'Welcome to Eventify!',
      message: 'Explore upcoming tech summits, hackathons, and cultural festivals across India.',
      type: 'system',
      link: '/events',
    },
    {
      user: org1._id,
      title: 'New Registrations Received',
      message: 'Your Bengaluru AI & Cloud Developer Summit has new ticket bookings.',
      type: 'booking',
      link: '/organizer/registrations',
    },
    {
      user: admin._id,
      title: 'Event Pending Approval',
      message: 'Quantum Computing & Cryptography Symposium is awaiting your review.',
      type: 'approval',
      link: '/admin/approvals',
    },
  ]);

  return { admin, org1, org2, participants: [p1, p2, p3, p4, p5], events: sampleEvents };
}

if (require.main === module) {
  connectDatabase()
    .then(() => seedDatabase(true))
    .then(() => {
      console.log('[Seed] Database seeded successfully with demo data!');
      return disconnectDatabase();
    })
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[Seed] Failed:', err);
      process.exit(1);
    });
}
