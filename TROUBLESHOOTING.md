# 🔧 Troubleshooting Guide

## Common Issues & Solutions

---

## ❌ Issue: "Port 3000 already in use"

**Error Message:**
```
Error: listen EADDRINUSE: address already in use :::3000
```

**Solutions:**

### Option 1: Use different port
```bash
PORT=3001 npm run dev
```
Then visit `http://localhost:3001`

### Option 2: Kill process on port 3000

**macOS/Linux:**
```bash
lsof -i :3000
kill -9 <PID>
npm run dev
```

**Windows:**
```bash
netstat -ano | findstr :3000
taskkill /PID <PID> /F
npm run dev
```

### Option 3: Wait a moment
Sometimes it takes a few seconds for the port to free up:
```bash
# Wait 10 seconds and try again
npm run dev
```

---

## ❌ Issue: "ENOENT: Cannot find module 'socket.io'"

**Error Message:**
```
Error: Cannot find module 'socket.io'
at Module._load (internal/modules/commonjs/cjs.js:...)
```

**Solution:**
Missing dependencies. Install them:

```bash
npm install
```

**Verify:**
```bash
npm list socket.io socket.io-client
```

Should show:
```
├── socket.io@4.7.2
└── socket.io-client@4.7.2
```

---

## ❌ Issue: Messages not appearing in other tabs

**Symptoms:**
- Message sent in Tab 1
- Nothing appears in Tab 2
- Connection shows as "Connected"

**Troubleshooting:**

### 1. Check console for errors
- Open browser DevTools: `F12` or `Ctrl+Shift+I`
- Check Console tab for red errors
- Look for Socket.IO connection logs

### 2. Refresh the page
```
F5 or Ctrl+R
```
Then try sending a message again.

### 3. Check Socket.IO connection

In browser Console, run:
```javascript
// This should log your socket ID
console.log('Connected tabs should all show messages');
```

### 4. Check server logs
Look at terminal where `npm run dev` is running. Should show:
```
[Socket.IO] Message broadcast: <your message>
```

If not showing, message didn't reach server.

### 5. Check Network tab
- Open DevTools → Network tab
- Look for WebSocket connections (should show `localhost`)
- If red/failed, check firewall/network settings

---

## ❌ Issue: "Connection refused" or "Disconnected" status

**Symptoms:**
- Red "Disconnected" status
- Can't send messages
- Input field is disabled

**Causes & Solutions:**

### 1. Server not running
Check if `npm run dev` is still running in terminal. If terminal closed:
```bash
npm run dev
```

### 2. Wrong URL
Verify you're visiting:
```
http://localhost:3000
```

NOT:
```
http://127.0.0.1:3000        # Different address format
http://yourmachine.local:3000  # Wrong host
```

### 3. Firewall blocking
If running on network:
- Check firewall settings
- Allow Node.js through firewall
- Try `PORT=8080 npm run dev` (some networks block 3000)

### 4. Browser network settings
- Check browser proxy settings
- Try incognito/private window
- Try different browser

### 5. Network connectivity
```bash
# Test if server is running
curl http://localhost:3000
```

Should return HTML content, not connection refused.

---

## ❌ Issue: Only one tab shows messages (not all tabs)

**Symptoms:**
- Send message in Tab 1, it appears there
- Don't see it in Tab 2
- Both tabs show "Connected"

**Solutions:**

### 1. Check browser console for Socket.IO events
In Tab 2, open DevTools Console and run:
```javascript
// You should see Socket.IO debug messages
// If not, Socket.IO isn't initialized properly
```

### 2. Check if both tabs are properly connected
- Tab 1: Should have green "Connected"
- Tab 2: Should have green "Connected"

If not, try:
- Refresh Tab 2: `F5`
- Close and reopen Tab 2

### 3. Check server broadcast
On server terminal, when sending message, should see:
```
[Socket.IO] Message broadcast: <text>
```

If not seeing this, message didn't reach server.

### 4. Verify component is mounted
Tab 2 needs to have Chat component loaded. Check:
- Page loaded completely (no spinning/errors)
- UI is visible
- Input field is not disabled

---

## ❌ Issue: "Cannot GET /" error

**Error Message:**
```
Cannot GET /
```

**Causes:**

### 1. server.js not running
- Make sure `npm run dev` is running
- Check terminal for errors
- Should show: `[App] Ready on http://localhost:3000`

### 2. next.config.mjs missing output: 'standalone'
Check that `next.config.mjs` has:
```javascript
output: 'standalone',
```

### 3. Next.js app not built
Run:
```bash
npm run build
npm run dev
```

---

## ❌ Issue: "TypeError: socket is null"

**Error in browser console:**
```
TypeError: Cannot read property 'emit' of null
```

**Cause:** Socket hasn't connected yet when trying to send message

**Solution:**
- Check if "Connected" status is green before sending
- Button should be disabled if not connected
- If not, messages won't send
- Wait for connection then try again

---

## ❌ Issue: Lots of Socket.IO connection messages in console

**Symptoms:**
```
[Socket.IO] Connected: ...
[Socket.IO] Disconnected
[Socket.IO] Connected: ...
[Socket.IO] Disconnected
... (repeating)
```

**Cause:** Socket constantly reconnecting/disconnecting

**Solutions:**

### 1. Check network stability
- Is internet connection unstable?
- Try on different network (WiFi vs wired)
- Try connecting to server from another tab

### 2. Check server logs
Look for errors in terminal where `npm run dev` runs

### 3. Restart everything
```bash
# Stop server: Ctrl+C
# Clear browser cache
# Refresh page
npm run dev
```

### 4. Increase reconnection timeout (advanced)
In `hooks/use-socket.ts`, modify:
```typescript
const socketInstance = io({
  transports: ['websocket', 'polling'],
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
});
```

---

## ❌ Issue: App works locally but not on deployed server

**When deploying to production:**

### 1. Environment variables
- Check `PORT` is correctly set
- Verify `NODE_ENV` is production
- Check any other config vars

### 2. Firewall/Network
- Ensure WebSocket connections are allowed
- Check if ISP/host blocks certain ports
- Try different port: `PORT=8080`

### 3. Build process
Ensure build completes successfully:
```bash
npm run build
# Should show "Build complete"
```

### 4. Server logs
Check server logs for errors when deployed

### 5. Browser network tab
Check if WebSocket upgrade happening in Network tab

---

## ✅ Testing Checklist

Use this to verify everything works:

```
□ Dependencies installed:  npm list socket.io
□ Server starting:         npm run dev (see ready message)
□ Page loads:              http://localhost:3000 (no errors)
□ Connection established:  See "Connected" status (green)
□ Type message:            Can type in input field
□ Send button working:     Click "Send" (not disabled)
□ Message appears locally: Message shows in Tab 1 ✓
□ Message in other tabs:   Message shows in Tab 2 ✓
□ Multiple messages:       Send several, all show ✓
□ Reconnection:            Close tab, reopen, history loads ✓
```

If all ✓, your setup is working perfectly! 🎉

---

## 🛠️ Debug Mode

Enable detailed logging for troubleshooting:

### Browser Console Debugging
Open DevTools Console and run:
```javascript
// Enable Socket.IO debug logging
localStorage.debug = '*';
location.reload(); // Refresh page
```

This shows detailed Socket.IO events.

### Server Debugging
The server already logs important events:
```
[Server] listening on port 3000
[Socket.IO] User connected: <id>
[Socket.IO] Message broadcast: <text>
[Socket.IO] User disconnected: <id>
```

Look for these in terminal.

### Browser Network Tab
Check Socket.IO WebSocket:
1. DevTools → Network tab
2. Filter: "WS" (WebSocket)
3. Should show active `localhost` connection
4. Click it to see messages flowing

---

## 📞 Still Having Issues?

### Check these files exist:
```bash
ls -la server.js
ls -la app/page.tsx
ls -la components/chat.tsx
ls -la hooks/use-socket.ts
```

All should exist and be readable.

### Verify package.json changes:
```bash
grep "socket.io" package.json
```

Should show both:
```
"socket.io": "^4.7.2",
"socket.io-client": "^4.7.2",
```

### Check node_modules installed:
```bash
ls -la node_modules/socket.io
ls -la node_modules/socket.io-client
```

Both directories should exist.

### Final nuclear option:
```bash
rm -rf node_modules package-lock.json
npm install
npm run dev
```

This completely reinstalls everything fresh.

---

## 📝 Getting Help

When reporting issues, include:

1. **Error message** (exact text)
2. **What you were doing** (step-by-step)
3. **What you expected** vs **what happened**
4. **System info** (Windows/Mac/Linux, browser, Node version)
5. **Terminal output** (from `npm run dev`)
6. **Browser console errors** (F12 → Console)

---

**Good luck! You've got this! 🚀**

If something still isn't working, try the "Final nuclear option" section above.
