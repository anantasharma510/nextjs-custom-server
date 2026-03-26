# Next.js Chat Application with Socket.IO

A real-time chat application built with **Next.js 16**, **React 19**, and **Socket.IO** that enables multi-tab, cross-browser communication.

## 📁 Project Structure

```
project-root/
├── server.js                 # Custom Node.js server with Socket.IO
├── app/
│   ├── layout.tsx            # Root layout
│   ├── page.tsx              # Chat page
│   └── globals.css           # Global styles
├── components/
│   ├── chat.tsx              # Chat UI component
│   └── ui/                   # shadcn/ui components (pre-included)
├── hooks/
│   └── use-socket.ts         # Custom Socket.IO hook
├── public/                   # Static files
├── package.json              # Dependencies and scripts
├── next.config.mjs           # Next.js configuration
└── tsconfig.json             # TypeScript configuration
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

This will install:
- `socket.io` - Real-time communication server
- `socket.io-client` - Real-time communication client
- All other dependencies from package.json

### 2. Run the Development Server

```bash
npm run dev
```

The app will start on `http://localhost:3000`

**Console Output:**
```
[Server] listening on port 3000
[App] Ready on http://localhost:3000
```

### 3. Test in Multiple Tabs

1. Open `http://localhost:3000` in your browser
2. Open the same URL in a new tab (or different browser window)
3. Type a message in one tab and click "Send"
4. The message appears **instantly** in all other tabs/windows

## 🔧 Architecture Overview

### Server-Side (`server.js`)

- **Custom HTTP Server**: Uses Node.js `http.createServer()` to handle both Next.js and Socket.IO
- **Socket.IO Integration**: Attached to the HTTP server for WebSocket communication
- **In-Memory Storage**: Messages stored in a simple array (persists while server is running)
- **Event Handlers**:
  - `connection`: New user connects → sends existing messages
  - `send_message`: Receives message → broadcasts to all clients
  - `disconnect`: Cleans up when user leaves

### Client-Side

#### `useSocket` Hook (`hooks/use-socket.ts`)
- Establishes Socket.IO connection on component mount
- Provides `socket` instance and `isConnected` state
- Auto-reconnects on disconnect
- Cleans up on unmount

#### `Chat` Component (`components/chat.tsx`)
- **Message Display**: Shows all messages with timestamps
- **Real-Time Sync**: Listens for `receive_message` events
- **Message Input**: Type and send with Enter or button click
- **Connection Status**: Visual indicator of server connection
- **Auto-Scroll**: Scrolls to latest message automatically
- **Empty State**: Friendly message when no messages yet

## 📋 How It Works

### Message Flow

```
┌─────────────────────────────────────────────────────────┐
│                    Socket.IO Server                      │
│  (stores messages in memory, broadcasts to all clients)  │
└────────────┬──────────────────────────┬──────────────────┘
             │                          │
        [emit: send_message]       [emit: receive_message]
             │                          │
      ┌──────▼─────┐            ┌──────▼─────┐
      │  Browser 1 │            │  Browser 2 │
      │  (Tab/Win) │            │  (Tab/Win) │
      └────────────┘            └────────────┘
      
1. User types in Browser 1 → clicks Send
2. Browser 1 emits "send_message" to server
3. Server stores message, broadcasts "receive_message" to ALL clients
4. Browser 1, Browser 2, all other open tabs update instantly
```

### Event Sequence

```
Client (Chat Component)          Server (server.js)
        │                              │
        ├──────── connect ────────────>│
        │<─── load_messages ──────────┤ (sends existing messages)
        │                              │
        ├──── send_message:{text} ───>│
        │                              │ (stores, broadcasts)
        │<─── receive_message ────────┤ (to all clients)
        │                              │
        └──────── disconnect ────────>│
```

## 🎯 Features

✅ **Real-Time Communication** - Messages sync across all tabs instantly  
✅ **Multi-Client Support** - Multiple users/tabs can chat simultaneously  
✅ **Message History** - New clients receive all previous messages  
✅ **Connection Status** - Visual indicator shows if connected  
✅ **Auto-Reconnect** - Automatically attempts to reconnect if disconnected  
✅ **Responsive UI** - Works on desktop and mobile browsers  
✅ **No Database** - Messages in memory (simple, fast, perfect for demo)  
✅ **Minimal & Clean** - ~400 lines of code total  

## 📦 Dependencies

### Production
- `next@16.2.0` - React framework with App Router
- `react@19.2.4` - UI library
- `socket.io@4.7.2` - Real-time server
- `socket.io-client@4.7.2` - Real-time client

### UI Components
- `@radix-ui/*` - Accessible component primitives
- `tailwindcss@4.2.0` - Utility-first CSS
- `lucide-react` - Icon library

## 🔨 Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server (custom Node.js with Socket.IO) |
| `npm run build` | Build Next.js app for production |
| `npm start` | Run production server |
| `npm run lint` | Run ESLint |

## 🛠️ Production Build

For production deployment:

```bash
npm run build
npm start
```

The production build:
- Optimizes Next.js app
- Runs custom server on port 3000 (or `$PORT` env variable)
- Messages persist in memory during uptime

For persistent storage, you can replace the in-memory `messages` array in `server.js` with:
- Database (PostgreSQL, MongoDB, Firebase)
- Redis for distributed setups
- File system storage

## 🎨 Customization

### Change Port
```bash
PORT=8080 npm run dev
```

### Add Database
Replace this in `server.js`:
```javascript
let messages = [];
```

With database queries:
```javascript
const db = require('./db');
// Load on server start
// Save on new message
```

### Add Authentication
Add middleware in `server.js` or Socket.IO connection handler:
```javascript
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  // verify token...
  next();
});
```

### Customize Styling
Edit `/app/globals.css` or modify Tailwind classes in `components/chat.tsx`

## 🧪 Testing

### Local Testing
1. Open `http://localhost:3000` in multiple browser tabs
2. Open in different browser windows
3. Open in mobile browser while desktop has window open
4. Type messages - they sync across all instantly

### Check Logs
- Server logs: Check terminal where `npm run dev` is running
- Client logs: Open browser DevTools → Console tab

## 📝 Common Issues & Solutions

### Messages not appearing?
- Check if Socket.IO is connected (green status indicator)
- Open browser DevTools → Network → WebSocket
- Verify server is running: `npm run dev`

### "Connection refused" error?
- Ensure port 3000 is not in use
- Try: `PORT=3001 npm run dev`

### Messages disappeared after page reload?
- This is expected - messages are in-memory only
- For persistence, add database integration (see Customization)

### Multiple Socket.IO connections?
- Check that `useSocket` hook is called only once per component tree
- Wrap in React.StrictMode if needed for debugging

## 📚 API Reference

### Socket.IO Events

#### Server Events
| Event | Payload | Description |
|-------|---------|-------------|
| `load_messages` | `Message[]` | Sends initial messages to new connection |
| `receive_message` | `Message` | Broadcasts new message to all clients |

#### Client Events
| Event | Payload | Description |
|-------|---------|-------------|
| `send_message` | `{text: string}` | Send a message from client |

#### Message Structure
```typescript
interface Message {
  id: number;           // Unique timestamp-based ID
  text: string;         // Message content
  timestamp: string;    // Formatted time string
  socketId: string;     // Socket.IO connection ID
}
```

## 🚀 Next Steps

- Add usernames/display names
- Add emoji reactions
- Add typing indicators ("user is typing...")
- Add user list/presence
- Add message encryption
- Add persistent database
- Add authentication
- Deploy to Vercel, Heroku, Railway, or DigitalOcean

## 📄 License

Open source - use freely!

---

**Built with ❤️ using Next.js, React, and Socket.IO**
