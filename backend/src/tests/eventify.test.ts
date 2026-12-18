import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../app';
import { Category } from '../models/Category';
import { Event } from '../models/Event';
import { User } from '../models/User';

let mongoServer: MongoMemoryServer;
let adminToken = '';
let organizerToken = '';
let participantToken = '';
let categoryId = '';
let createdEventId = '';
let pastEventId = '';
let ticketTypeId = '';
let bookingId = '';
let ticketQrToken = '';
let ticketCode = '';

before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());

  const cat = await Category.create({
    name: 'Technology',
    slug: 'technology',
    icon: 'Cpu',
    color: '#4F46E5',
  });
  categoryId = cat._id.toString();

  await User.create({
    name: 'Admin User',
    email: 'admin@test.in',
    passwordHash: await bcrypt.hash('Admin@123', 10),
    role: 'admin',
    status: 'active',
  });
});

after(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('Eventify API End-to-End Test Suite', () => {
  it('1. Registers a new participant and organizer', async () => {
    const pRes = await request(app).post('/api/auth/register').send({
      name: 'Rohit Test',
      email: 'rohit@test.in',
      password: 'Password@123',
      role: 'participant',
    });
    assert.equal(pRes.status, 201);
    assert.ok(pRes.body.data.token);
    participantToken = pRes.body.data.token;

    const oRes = await request(app).post('/api/auth/register').send({
      name: 'Aarav Org',
      email: 'aarav@test.in',
      password: 'Password@123',
      role: 'organizer',
      organizationName: 'TechPulse',
    });
    assert.equal(oRes.status, 201);
    organizerToken = oRes.body.data.token;
  });

  it('2. Rejects registration with an existing email', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Duplicate',
      email: 'rohit@test.in',
      password: 'Password@123',
      role: 'participant',
    });
    assert.equal(res.status, 409);
  });

  it('3. Logs in with valid credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'admin@test.in',
      password: 'Admin@123',
    });
    assert.equal(res.status, 200);
    adminToken = res.body.data.token;
    assert.ok(adminToken);
  });

  it('4. Rejects login with invalid credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'admin@test.in',
      password: 'WrongPassword',
    });
    assert.equal(res.status, 401);
  });

  it('5. Blocks participant from accessing admin routes (RBAC)', async () => {
    const res = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${participantToken}`);
    assert.equal(res.status, 403);
  });

  it('6. Organizer creates a new event', async () => {
    const futureDate = new Date(Date.now() + 15 * 86400000).toISOString();
    const closeDate = new Date(Date.now() + 10 * 86400000).toISOString();

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({
        title: 'Bengaluru Tech Summit 2027',
        description: 'A flagship full-stack and AI conference in Bengaluru.',
        category: categoryId,
        organizerName: 'TechPulse',
        bannerUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87',
        eventDate: futureDate,
        startTime: '09:00',
        endTime: '17:00',
        registrationCloseDate: closeDate,
        venueName: 'NIMHANS Convention Centre',
        address: 'Hosur Road',
        city: 'Bengaluru',
        mode: 'offline',
        capacity: 100,
        ticketTypes: [
          { name: 'General', price: 499, totalQuantity: 2, description: 'Standard pass' },
        ],
      });
    assert.equal(res.status, 201);
    createdEventId = res.body.data._id;
    ticketTypeId = res.body.data.ticketTypes[0]._id;
  });

  it('7. Organizer submits event for admin approval', async () => {
    const res = await request(app)
      .post(`/api/events/${createdEventId}/submit`)
      .set('Authorization', `Bearer ${organizerToken}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.status, 'pending_approval');
  });

  it('8. Admin rejects and then approves an event', async () => {
    const rejRes = await request(app)
      .post(`/api/events/${createdEventId}/reject`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ reason: 'Please verify venue details.' });
    assert.equal(rejRes.status, 200);
    assert.equal(rejRes.body.data.status, 'rejected');

    await request(app)
      .post(`/api/events/${createdEventId}/submit`)
      .set('Authorization', `Bearer ${organizerToken}`);

    const appRes = await request(app)
      .post(`/api/events/${createdEventId}/approve`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(appRes.status, 200);
    assert.equal(appRes.body.data.status, 'published');
  });

  it('9 & 10. Searches and filters published events', async () => {
    const searchRes = await request(app).get('/api/events?search=Bengaluru');
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.data.events.length, 1);

    const filterRes = await request(app).get(`/api/events?category=${categoryId}&priceType=paid`);
    assert.equal(filterRes.status, 200);
    assert.equal(filterRes.body.data.events.length, 1);
  });

  it('11. Prevents booking more tickets than available (no overselling)', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${participantToken}`)
      .send({
        eventId: createdEventId,
        ticketTypeId,
        quantity: 5,
        attendeeName: 'Rohit Test',
        attendeeEmail: 'rohit@test.in',
        paymentMethod: 'simulated_upi',
      });
    assert.equal(res.status, 409);
  });

  it('12. Participant registers for an event and receives digital ticket with QR token', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${participantToken}`)
      .send({
        eventId: createdEventId,
        ticketTypeId,
        quantity: 1,
        attendeeName: 'Rohit Test',
        attendeeEmail: 'rohit@test.in',
        paymentMethod: 'simulated_upi',
      });
    assert.equal(res.status, 201);
    bookingId = res.body.data.registration._id;
    ticketQrToken = res.body.data.tickets[0].qrToken;
    ticketCode = res.body.data.tickets[0].ticketCode;
    assert.ok(ticketQrToken);
    assert.match(ticketCode, /^TKT-/);
  });

  it('13. Rejects invalid/tampered QR code', async () => {
    const res = await request(app)
      .post('/api/attendance/check-in')
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ qrToken: 'TAMPERED.QR.TOKEN.1234' });
    assert.equal(res.status, 400);
  });

  it('14 & 15. Scans valid QR code once and blocks duplicate scan', async () => {
    const okRes = await request(app)
      .post('/api/attendance/check-in')
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ qrToken: ticketQrToken, eventId: createdEventId });
    assert.equal(okRes.status, 200);

    const dupRes = await request(app)
      .post('/api/attendance/check-in')
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ qrToken: ticketQrToken, eventId: createdEventId });
    assert.equal(dupRes.status, 409);
  });

  it('16. Cancels an eligible registration and restores ticket availability', async () => {
    const res = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${participantToken}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.status, 'cancelled');
  });

  it('17. Prevents registration for a cancelled event', async () => {
    await request(app)
      .post(`/api/events/${createdEventId}/cancel`)
      .set('Authorization', `Bearer ${organizerToken}`);

    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${participantToken}`)
      .send({
        eventId: createdEventId,
        ticketTypeId,
        quantity: 1,
        attendeeName: 'Rohit Test',
        attendeeEmail: 'rohit@test.in',
        paymentMethod: 'simulated_upi',
      });
    assert.equal(res.status, 400);
  });

  it('18. Submits feedback for a completed event and blocks duplicate feedback', async () => {
    const orgUser = await User.findOne({ email: 'aarav@test.in' });
    const partUser = await User.findOne({ email: 'rohit@test.in' });
    const pastEv = await Event.create({
      title: 'Past Workshop',
      slug: 'past-workshop-test',
      description: 'Completed workshop for feedback test.',
      category: categoryId,
      organizer: orgUser!._id,
      organizerName: 'TechPulse',
      bannerUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4',
      eventDate: new Date(Date.now() - 3 * 86400000),
      startTime: '10:00',
      endTime: '15:00',
      registrationCloseDate: new Date(Date.now() - 5 * 86400000),
      venueName: 'Tech Hub',
      address: 'MG Road',
      city: 'Bengaluru',
      mode: 'offline',
      capacity: 50,
      ticketTypes: [{ name: 'Free', price: 0, totalQuantity: 50, soldQuantity: 1 }],
      status: 'completed',
    });
    pastEventId = pastEv._id.toString();

    const { Registration } = await import('../models/Registration');
    await Registration.create({
      bookingReference: 'EVT-PAST-001',
      event: pastEv._id,
      participant: partUser!._id,
      ticketTypeId: pastEv.ticketTypes[0]._id,
      ticketTypeName: 'Free',
      quantity: 1,
      unitPrice: 0,
      totalAmount: 0,
      attendeeName: 'Rohit Test',
      attendeeEmail: 'rohit@test.in',
      status: 'confirmed',
    });

    const fbRes = await request(app)
      .post('/api/feedback')
      .set('Authorization', `Bearer ${participantToken}`)
      .send({
        eventId: pastEventId,
        overallRating: 5,
        organizationRating: 5,
        venueRating: 4,
        comments: 'Excellent hands-on workshop!',
      });
    assert.equal(fbRes.status, 201);

    const dupFb = await request(app)
      .post('/api/feedback')
      .set('Authorization', `Bearer ${participantToken}`)
      .send({
        eventId: pastEventId,
        overallRating: 4,
        organizationRating: 4,
        venueRating: 4,
        comments: 'Duplicate attempt',
      });
    assert.equal(dupFb.status, 409);
  });

  it('19. Exports participant list as CSV and verifies dashboard analytics', async () => {
    const csvRes = await request(app)
      .get('/api/analytics/export/participants')
      .set('Authorization', `Bearer ${organizerToken}`);
    assert.equal(csvRes.status, 200);
    assert.ok(csvRes.headers['content-type'].includes('text/csv'));

    const adminStats = await request(app)
      .get('/api/analytics/admin')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(adminStats.status, 200);
    assert.ok(adminStats.body.data.summary.totalUsers >= 3);

    const orgStats = await request(app)
      .get('/api/analytics/organizer')
      .set('Authorization', `Bearer ${organizerToken}`);
    assert.equal(orgStats.status, 200);
    assert.ok(orgStats.body.data.summary.totalEvents >= 1);
  });
});
