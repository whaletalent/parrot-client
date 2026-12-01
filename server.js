import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import express from "express";
import { Server } from "socket.io";

const port = process.env.PORT || 8080;
const dist = fileURLToPath(new URL("./dist", import.meta.url));

const app = express();
const httpServer = createServer(app);
// Same origin by default (this server serves the app, and in development the
// Vite proxy forwards /socket.io). Set CORS_ORIGIN only to let a client on
// another origin connect.
const corsOrigin = process.env.CORS_ORIGIN;
const io = new Server(httpServer, {
  cors: corsOrigin ? { origin: corsOrigin } : undefined,
});

/** Longest message accepted, in characters (the client enforces the same). */
const MAX_MESSAGE = 225;
const MAX_NICK = 40;
const isText = (v, max) => typeof v === "string" && v.trim() !== "" && v.length <= max;

/** Users in the chat, keyed by socket id. */
let users = [];

if (corsOrigin) {
  app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", corsOrigin);
    next();
  });
}

app.get("/online", (req, res) => {
  res.send(users);
});

// The client uses hash routes, so "/" (index.html) is the only page; any
// other missing path is a real 404, not the app shell.
app.use(express.static(dist));

io.on("connection", (socket) => {
  console.log("new socket:", socket.id);

  // entered the chat
  socket.on("CREATED", (data) => {
    if (!isText(data?.nick, MAX_NICK) || !isText(data?.color, 20)) return;
    const user = { id: socket.id, nick: data.nick.trim(), color: data.color };
    users = users.filter((u) => u.id !== socket.id).concat(user);
    io.emit("CREATED", user);
  });

  // message to everyone
  socket.on("SEND_MESSAGE", (data) => {
    const user = users.find((u) => u.id === socket.id);
    if (!user || !isText(data?.message, MAX_MESSAGE)) return;
    // name and colour come from the server's record, not from the client
    io.emit("MESSAGE", {
      user: user.nick,
      color: user.color,
      message: data.message,
    });
  });

  // "disconnect" is reserved in Socket.IO 3+, so leaving is announced as USER_LEFT
  socket.on("disconnect", () => {
    const before = users.length;
    users = users.filter((u) => u.id !== socket.id);
    if (users.length !== before) {
      console.log("closed socket:", socket.id);
      io.emit("USER_LEFT", { id: socket.id });
    }
  });
});

httpServer.listen(port, () => {
  console.log(`running at port ${port}`);
});
