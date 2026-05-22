const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./src/db');
const authMiddleware = require('./src/middleware/auth');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'aurum_barber_secret_key_2026';

// Enable CORS and JSON parsing middlewares
app.use(cors());
app.use(express.json());

// Log incoming requests
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// --- Public Endpoints ---

// Check server status
app.get('/api/status', (req, res) => {
  res.json({ status: 'running', message: 'Aurelius Grooming Co. API is operational.' });
});

// Get all haircut and grooming services
app.get('/api/services', (req, res) => {
  const services = db.getServices();
  res.json(services);
});

// Get all barbers
app.get('/api/barbers', (req, res) => {
  const barbers = db.getBarbers();
  res.json(barbers);
});

// User Registration (Sign Up)
app.post('/api/auth/signup', (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({ message: 'All fields (name, email, password, phone) are required.' });
    }

    const users = db.getUsers();
    const existingUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (existingUser) {
      return res.status(400).json({ message: 'A user with this email already exists.' });
    }

    // Hash password
    const hashedPassword = bcrypt.hashSync(password, 10);

    const newUser = {
      id: 'usr_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    db.saveUsers(users);

    // Create JWT token
    const token = jwt.sign({ id: newUser.id, email: newUser.email, name: newUser.name }, JWT_SECRET, { expiresIn: '7d' });

    // Exclude password from response
    const { password: _, ...userWithoutPassword } = newUser;

    res.status(201).json({
      message: 'Registration successful.',
      token,
      user: userWithoutPassword
    });
  } catch (error) {
    console.error('Signup Error:', error);
    res.status(500).json({ message: 'An internal server error occurred during registration.' });
  }
});

// User Login (Sign In)
app.post('/api/auth/signin', (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const users = db.getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // Create JWT token
    const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: '7d' });

    // Exclude password from response
    const { password: _, ...userWithoutPassword } = user;

    res.json({
      message: 'Login successful.',
      token,
      user: userWithoutPassword
    });
  } catch (error) {
    console.error('Signin Error:', error);
    res.status(500).json({ message: 'An internal server error occurred during authentication.' });
  }
});


// --- Protected Endpoints ---

// Get active bookings for the logged-in user
app.get('/api/bookings', authMiddleware, (req, res) => {
  try {
    const bookings = db.getBookings();
    const userBookings = bookings.filter(b => b.userId === req.user.id);
    
    // Enrich booking data with service and barber details
    const services = db.getServices();
    const barbers = db.getBarbers();

    const enrichedBookings = userBookings.map(booking => {
      const service = services.find(s => s.id === booking.serviceId);
      const barber = barbers.find(b => b.id === booking.barberId);
      return {
        ...booking,
        service: service ? { name: service.name, price: service.price, duration: service.duration } : null,
        barber: barber ? { name: barber.name, role: barber.role } : null
      };
    });

    res.json(enrichedBookings);
  } catch (error) {
    console.error('Get Bookings Error:', error);
    res.status(500).json({ message: 'An error occurred fetching your bookings.' });
  }
});

// Book an appointment
app.post('/api/bookings', authMiddleware, (req, res) => {
  try {
    const { serviceId, barberId, date, time } = req.body;

    if (!serviceId || !barberId || !date || !time) {
      return res.status(400).json({ message: 'Missing booking details. Service, Barber, Date, and Time are all required.' });
    }

    const services = db.getServices();
    const barbers = db.getBarbers();

    const serviceExists = services.some(s => s.id === serviceId);
    const barberExists = barbers.some(b => b.id === barberId);

    if (!serviceExists || !barberExists) {
      return res.status(400).json({ message: 'Invalid Service ID or Barber ID.' });
    }

    const bookings = db.getBookings();

    // Simple conflict check: Is the barber already booked at this exact date and time?
    const isConflict = bookings.some(b => b.barberId === barberId && b.date === date && b.time === time);
    if (isConflict) {
      return res.status(409).json({ message: 'This barber is already booked at the selected date and time. Please choose another slot.' });
    }

    const newBooking = {
      id: 'bkg_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
      userId: req.user.id,
      serviceId,
      barberId,
      date,
      time,
      createdAt: new Date().toISOString()
    };

    bookings.push(newBooking);
    db.saveBookings(bookings);

    // Retrieve full service and barber details for enriched response
    const selectedService = services.find(s => s.id === serviceId);
    const selectedBarber = barbers.find(b => b.id === barberId);

    res.status(201).json({
      message: 'Booking created successfully.',
      booking: {
        ...newBooking,
        service: selectedService ? { name: selectedService.name, price: selectedService.price, duration: selectedService.duration } : null,
        barber: selectedBarber ? { name: selectedBarber.name, role: selectedBarber.role } : null
      }
    });
  } catch (error) {
    console.error('Create Booking Error:', error);
    res.status(500).json({ message: 'An error occurred while scheduling your appointment.' });
  }
});

// Cancel a booking
app.delete('/api/bookings/:id', authMiddleware, (req, res) => {
  try {
    const bookingId = req.params.id;
    const bookings = db.getBookings();
    
    const bookingIndex = bookings.findIndex(b => b.id === bookingId);
    
    if (bookingIndex === -1) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    const booking = bookings[bookingIndex];

    // Ensure the booking belongs to the logged-in user
    if (booking.userId !== req.user.id) {
      return res.status(403).json({ message: 'You are not authorized to cancel this booking.' });
    }

    // Remove the booking
    bookings.splice(bookingIndex, 1);
    db.saveBookings(bookings);

    res.json({ message: 'Appointment cancelled successfully.' });
  } catch (error) {
    console.error('Cancel Booking Error:', error);
    res.status(500).json({ message: 'An error occurred while cancelling your appointment.' });
  }
});

// Start the Express server
app.listen(PORT, () => {
  console.log(`===========================================================`);
  console.log(` Aurelius Grooming Co. Server is running on port ${PORT} `);
  console.log(` API Endpoint: http://localhost:${PORT}/api`);
  console.log(`===========================================================`);
});
