# ⚡ Quick Start - Next.js Chat with Socket.IO

## 1️⃣ Install Dependencies
```bash
npm install
```

## 2️⃣ Start the Server
```bash
npm run dev
```

You'll see:
```
[Server] listening on port 3000
[App] Ready on http://localhost:3000
```

## 3️⃣ Open Your Browser
Visit: `http://localhost:3000`

## 4️⃣ Test It
- Open the same URL in **another tab** or **different browser window**
- Type a message in one tab
- Click "Send" (or press Enter)
- Watch it appear **instantly** in all other tabs/windows! 🎉

---

## 📁 Files Modified/Created

```
✅ server.js                    - Custom Node.js + Socket.IO server
✅ app/page.tsx                 - Chat page
✅ components/chat.tsx          - Chat UI component
✅ hooks/use-socket.ts          - Socket.IO connection hook
✅ package.json                 - Added socket.io dependencies
✅ next.config.mjs              - Added standalone output
```

---

## 🔧 How to Use

### Send a Message
- Type in the input box
- Click "Send" OR press Enter
- Message broadcasts to all connected clients

### Check Connection
- Green "Connected" = Server is reachable
- Red "Disconnected" = Reconnecting...

### Multiple Devices
Works with:
- Multiple browser tabs ✅
- Multiple browser windows ✅
- Different browsers ✅
- Mobile browsers ✅

---

## 📝 Key Features

| Feature | Status |
|---------|--------|
| Real-time sync across tabs | ✅ |
| Message history on reconnect | ✅ |
| Connection status indicator | ✅ |
| Auto-reconnection | ✅ |
| Responsive design | ✅ |
| No database required | ✅ |

---

## 🛑 Stop the Server

Press `Ctrl + C` in the terminal

---

## 🚀 Production Deploy

```bash
npm run build
npm start
```

Then deploy to: Vercel, Heroku, Railway, AWS, DigitalOcean, etc.

---

## ❓ Something Not Working?

1. **Messages not appearing?**
   - Check if green "Connected" status is showing
   - Refresh browser (F5)

2. **Port 3000 already in use?**
   ```bash
   PORT=8080 npm run dev
   ```

3. **Need to check logs?**
   - Server: Terminal where `npm run dev` runs
   - Client: Browser Console (F12)

---

## 📚 More Info

See `CHAT_APP_SETUP.md` for detailed documentation

---

**Enjoy your real-time chat app! 🚀**
