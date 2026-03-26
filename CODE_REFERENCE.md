# 📚 Code Reference & Examples

Complete code listings for all files created for the Socket.IO chat app.

---

## 📄 File 1: `server.js` (Custom Node.js Server)

**Location:** `/server.js` (root directory)

**Size:** ~60 lines

**Purpose:** HTTP server with Socket.IO for real-time messaging

```javascript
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
```

**Key Parts:**

| Section | Purpose |
|---------|---------|
| `const dev = ...` | Detect production vs development |
| `let messages = []` | In-memory storage |
| `io.on('connection')` | New user connects |
| `socket.emit('load_messages')` | Send history to new user |
| `socket.on('send_message')` | Receive message from client |
| `io.emit('receive_message')` | Broadcast to all clients |
| `socket.on('disconnect')` | Clean up on disconnect |

---

## 📄 File 2: `app/page.tsx` (Main Page)

**Location:** `/app/page.tsx`

**Size:** ~6 lines

**Purpose:** Entry point that renders Chat component

```typescript
import { Chat } from '@/components/chat';

export default function Home() {
  return <Chat />;
}
```

**That's it!** Very simple - just imports and renders the Chat component.

---

## 📄 File 3: `components/chat.tsx` (Chat UI)

**Location:** `/components/chat.tsx`

**Size:** ~130 lines

**Purpose:** Complete chat interface

```typescript
'use client';

import { useEffect, useRef, useState } from 'react';
import { useSocket } from '@/hooks/use-socket';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

interface Message {
  id: number;
  text: string;
  timestamp: string;
  socketId: string;
}

export function Chat() {
  const { socket, isConnected } = useSocket();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Listen for incoming messages
  useEffect(() => {
    if (!socket) return;

    // Load initial messages
    socket.on('load_messages', (loadedMessages: Message[]) => {
      setMessages(loadedMessages);
      console.log('[Chat] Loaded messages:', loadedMessages);
    });

    // Listen for new messages
    socket.on('receive_message', (message: Message) => {
      setMessages((prev) => [...prev, message]);
      console.log('[Chat] Received message:', message);
    });

    return () => {
      socket.off('load_messages');
      socket.off('receive_message');
    };
  }, [socket]);

  const handleSendMessage = () => {
    if (!inputValue.trim() || !socket) return;

    socket.emit('send_message', { text: inputValue });
    setInputValue('');
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-2xl mx-auto bg-white">
      {/* Header */}
      <div className="border-b p-4 bg-gray-50">
        <h1 className="text-2xl font-bold text-gray-800">Chat Room</h1>
        <p className="text-sm text-gray-600 mt-1">
          Status:{' '}
          <span
            className={`font-semibold ${
              isConnected ? 'text-green-600' : 'text-red-600'
            }`}
          >
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </p>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-400">
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((message) => (
            <Card
              key={message.id}
              className="p-3 bg-blue-50 border border-blue-200 rounded-lg"
            >
              <div className="flex justify-between items-start">
                <p className="text-gray-800 break-words">{message.text}</p>
                <span className="text-xs text-gray-500 ml-2 whitespace-nowrap">
                  {message.timestamp}
                </span>
              </div>
            </Card>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t p-4 bg-gray-50">
        <div className="flex gap-2">
          <Input
            type="text"
            placeholder="Type a message..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={!isConnected}
            className="flex-1"
          />
          <Button
            onClick={handleSendMessage}
            disabled={!isConnected || !inputValue.trim()}
            className="px-6 bg-blue-600 hover:bg-blue-700"
          >
            Send
          </Button>
        </div>
        {!isConnected && (
          <p className="text-xs text-red-600 mt-2">
            Disconnected. Reconnecting...
          </p>
        )}
      </div>
    </div>
  );
}
```

**Key Sections:**

| Section | Purpose |
|---------|---------|
| `'use client'` | Client component (React hooks) |
| `useState(messages)` | Store message list |
| `useState(inputValue)` | Store input text |
| `useSocket()` | Get Socket.IO connection |
| `useEffect(() => scroll)` | Auto-scroll to latest message |
| `useEffect(() => listen)` | Listen for socket events |
| `handleSendMessage()` | Send message to server |
| `handleKeyPress()` | Send on Enter key |
| JSX Header | Chat title + connection status |
| JSX Messages | Message list display |
| JSX Input | Message input + send button |

---

## 📄 File 4: `hooks/use-socket.ts` (Socket Connection)

**Location:** `/hooks/use-socket.ts`

**Size:** ~35 lines

**Purpose:** Manage Socket.IO connection lifecycle

```typescript
'use client';

import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

export function useSocket() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Connect to Socket.IO server
    const socketInstance = io({
      transports: ['websocket', 'polling'],
    });

    socketInstance.on('connect', () => {
      console.log('[Socket.IO] Connected:', socketInstance.id);
      setIsConnected(true);
    });

    socketInstance.on('disconnect', () => {
      console.log('[Socket.IO] Disconnected');
      setIsConnected(false);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  return { socket, isConnected };
}
```

**Key Parts:**

| Part | Purpose |
|------|---------|
| `io()` | Create Socket.IO connection |
| `transports` | WebSocket first, fallback to polling |
| `on('connect')` | Connection successful |
| `on('disconnect')` | Connection lost |
| `return cleanup` | Disconnect on unmount |
| `return { socket, isConnected }` | Provide to components |

---

## 📝 File 5: `package.json` (Dependencies)

**Location:** `/package.json` (root)

**Changes Made:**

```json
{
  "name": "my-project",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "node server.js",        // ← CHANGED
    "build": "next build",
    "start": "node server.js",      // ← CHANGED
    "lint": "eslint ."
  },
  "dependencies": {
    "socket.io": "^4.7.2",          // ← ADDED
    "socket.io-client": "^4.7.2",   // ← ADDED
    "@hookform/resolvers": "^3.9.1",
    "... (all other dependencies)"
  },
  "devDependencies": {
    "... (all dev dependencies)"
  }
}
```

**What Changed:**

| Item | Before | After | Why |
|------|--------|-------|-----|
| `dev` script | `next dev` | `node server.js` | Use custom server |
| `start` script | `next start` | `node server.js` | Use custom server |
| `socket.io` | ✗ not present | `^4.7.2` | Server package |
| `socket.io-client` | ✗ not present | `^4.7.2` | Client package |

---

## 📝 File 6: `next.config.mjs` (Next.js Config)

**Location:** `/next.config.mjs` (root)

**Changes Made:**

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  output: 'standalone',  // ← ADDED
}

export default nextConfig
```

**What Changed:**

| Setting | Value | Purpose |
|---------|-------|---------|
| `output` | `'standalone'` | Bundles dependencies for custom server |

---

## 🔄 API Reference

### Socket.IO Server Events (server.js)

#### Event: `connection`
```javascript
io.on('connection', (socket) => {
  // New client connected
  console.log('User:', socket.id);
});
```

#### Event: `send_message` (from client)
```javascript
socket.on('send_message', (data) => {
  // data = { text: "Hello" }
  const message = {
    id: Date.now(),
    text: data.text,
    timestamp: new Date().toLocaleTimeString(),
    socketId: socket.id,
  };
  messages.push(message);
  io.emit('receive_message', message);
});
```

#### Event: `disconnect`
```javascript
socket.on('disconnect', () => {
  // Client disconnected
  console.log('User left:', socket.id);
});
```

#### Method: `socket.emit()`
```javascript
// Send to this client only
socket.emit('load_messages', messages);

// Broadcast to all clients
io.emit('receive_message', message);
```

---

### Socket.IO Client Events (Chat component)

#### Event: `load_messages` (from server)
```typescript
socket.on('load_messages', (loadedMessages: Message[]) => {
  setMessages(loadedMessages);
});
```

#### Event: `receive_message` (from server)
```typescript
socket.on('receive_message', (message: Message) => {
  setMessages((prev) => [...prev, message]);
});
```

#### Method: `socket.emit()` (to server)
```typescript
socket.emit('send_message', { text: inputValue });
```

---

## 🗂️ Data Types

### Message Object

```typescript
interface Message {
  id: number;        // Unique ID (timestamp)
  text: string;      // Message content
  timestamp: string; // Formatted time
  socketId: string;  // Sender's socket ID
}

// Example:
{
  id: 1711234567890,
  text: "Hello, everyone!",
  timestamp: "2:34:45 PM",
  socketId: "abc123xyz"
}
```

### Socket Connection State

```typescript
{
  socket: Socket | null,   // Socket.IO instance
  isConnected: boolean     // true if connected
}

// Usage in component:
const { socket, isConnected } = useSocket();
```

---

## 📊 Message Flow Code Examples

### Sending a Message

```typescript
// In components/chat.tsx

const handleSendMessage = () => {
  if (!inputValue.trim() || !socket) return;
  
  // 1. Emit to server
  socket.emit('send_message', { text: inputValue });
  
  // 2. Clear input
  setInputValue('');
};
```

### Receiving a Message

```typescript
// In components/chat.tsx

socket.on('receive_message', (message: Message) => {
  // 1. Add to state
  setMessages((prev) => [...prev, message]);
  
  // 2. Auto-scroll to new message
  messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
});
```

### Loading History

```typescript
// In server.js (on new connection)

socket.emit('load_messages', messages);

// In components/chat.tsx (receiving)

socket.on('load_messages', (loadedMessages: Message[]) => {
  setMessages(loadedMessages);
});
```

---

## 🎨 Styling Classes Used

### Tailwind CSS Classes

| Component | Classes |
|-----------|---------|
| Container | `flex flex-col h-screen max-w-2xl mx-auto bg-white` |
| Header | `border-b p-4 bg-gray-50` |
| Title | `text-2xl font-bold text-gray-800` |
| Connection Status | `font-semibold text-green-600` / `text-red-600` |
| Messages Area | `flex-1 overflow-y-auto p-4 space-y-4 bg-white` |
| Message Card | `p-3 bg-blue-50 border border-blue-200 rounded-lg` |
| Input Area | `border-t p-4 bg-gray-50` |
| Button | `px-6 bg-blue-600 hover:bg-blue-700` |

---

## 🔌 Environment Variables

### Optional

```bash
# Change port
PORT=8080 npm run dev

# Production mode
NODE_ENV=production npm start
```

### No Required Environment Variables

This app works with zero config - no API keys, tokens, or secrets needed!

---

## ✅ Checklist: Files Created

```
✅ server.js (60 lines)
✅ app/page.tsx (6 lines)
✅ components/chat.tsx (130 lines)
✅ hooks/use-socket.ts (35 lines)
✅ package.json (modified)
✅ next.config.mjs (modified)

Total: ~230 lines of production code
```

---

## 📌 Key Code Patterns

### Pattern 1: Socket Connection Hook
```typescript
export function useSocket() {
  const [socket, setSocket] = useState<Socket | null>(null);
  
  useEffect(() => {
    const socketInstance = io();
    socketInstance.on('connect', () => setIsConnected(true));
    setSocket(socketInstance);
    return () => socketInstance.disconnect();
  }, []);
  
  return { socket, isConnected };
}
```

### Pattern 2: Message Broadcast
```javascript
socket.on('send_message', (data) => {
  messages.push(data);
  io.emit('receive_message', data); // To ALL clients
});
```

### Pattern 3: React State Update
```typescript
socket.on('receive_message', (message) => {
  setMessages(prev => [...prev, message]); // Immutable update
});
```

### Pattern 4: Cleanup on Unmount
```typescript
useEffect(() => {
  const socketInstance = io();
  return () => {
    socketInstance.disconnect(); // Cleanup
  };
}, []);
```

---

**That's everything! All the code you need to build this app.** 🚀
