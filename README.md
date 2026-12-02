# Parrot: simple chat with Vue, Vuetify, Node.js and Socket.IO

Pick a nickname and a colour, enter the room and chat in real time with everyone online.

## Stack

| Part   | Tools                                                         |
| ------ | ------------------------------------------------------------- |
| Client | Vue 3, Vue Router, Vuetify, Socket.IO client, built with Vite |
| Server | Node.js 24+, Express 5, Socket.IO 4                           |

## Run it

```bash
npm install        # also builds the client into dist/
npm start          # serves the app and the chat on http://localhost:8080
```

Set `PORT` to use another port.

## Develop

```bash
npm start          # chat server on :8080
npm run dev        # Vite on :5173, proxying /socket.io and /online to :8080
npm run lint
npm run build
```

`PARROT_SERVER` changes where the dev proxy points, and `VITE_SERVER_URL` makes the client talk to a chat server on another origin. The server only accepts same-origin connections unless `CORS_ORIGIN` names the client's origin (for example `CORS_ORIGIN=https://example.github.io`).

The server checks every event: a nickname up to 40 characters, messages up to 225, and the sender's name and colour always come from its own record.
