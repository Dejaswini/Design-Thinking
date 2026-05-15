require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: ['http://localhost:5173', 'http://127.0.0.1:5173'], methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] }
});

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'], credentials: true }));
app.use(express.json({ limit: '10mb' }));

// Attach io to requests for Socket.IO access in controllers
app.use((req, res, next) => { req.io = io; next(); });

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/patients', require('./routes/patients'));
app.use('/api/doctors', require('./routes/doctors'));
app.use('/api/appointments', require('./routes/appointments'));
app.use('/api/visits', require('./routes/visits'));
app.use('/api/prescriptions', require('./routes/prescriptions'));
app.use('/api/queue', require('./routes/queue'));
app.use('/api/qr', require('./routes/qr'));
app.use('/api/insurance', require('./routes/insurance'));
app.use('/api/ai', require('./routes/ai'));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'OK', timestamp: new Date() }));

// Socket.IO connection
io.on('connection', (socket) => {
  console.log('🔌 Client connected:', socket.id);
  socket.on('join-pharmacy', (phcName) => { 
    const room = `pharmacy:${phcName || 'PHC-General'}`;
    socket.join(room); 
    console.log(`💊 Pharmacy joined room: ${room}`); 
  });
  socket.on('join-queue', (doctorId) => { socket.join(`queue-${doctorId}`); });
  socket.on('disconnect', () => { console.log('❌ Client disconnected:', socket.id); });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 UDHCP Server running on port ${PORT}`));
