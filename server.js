const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { Server } = require('socket.io');

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();

// In-memory message storage
let messages = [];

app.prepare().then(() => {
  const server = createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  });

  // Initialize Socket.IO
  const io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  // Socket.IO event handlers
  io.on('connection', (socket) => {
    console.log('[Socket.IO] User connected:', socket.id);

    // Send existing messages to the newly connected client
    socket.emit('load_messages', messages);

    // Handle incoming messages
    socket.on('send_message', (data) => {
      const message = {
        id: Date.now(),
        text: data.text,
        timestamp: new Date().toLocaleTimeString(),
        socketId: socket.id,
      };

      // Store message in memory
      messages.push(message);

      // Broadcast message to all connected clients
      io.emit('receive_message', message);
      console.log('[Socket.IO] Message broadcast:', message.text);
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log('[Socket.IO] User disconnected:', socket.id);
    });
  });

  const PORT = process.env.PORT || 3000;
  server.listen(PORT, () => {
    console.log(`[Server] listening on port ${PORT}`);
    console.log(`[App] Ready on http://localhost:${PORT}`);
  });
});
