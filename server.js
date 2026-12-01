import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import express from "express";
import { Server } from "socket.io";

const port = process.env.PORT || 8080;
const dist = fileURLToPath(new URL("./dist", import.meta.url));

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  // allow the Vite dev server (another origin) during development
  cors: { origin: process.env.CORS_ORIGIN ?? "*" },
});

/** Users in the chat, keyed by socket id. */
let users = [];

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept",
  );
  next();
});

app.get("/online", (req, res) => {
  res.send(users);
});

app.use(express.static(dist));
// the client uses hash routes, so every other GET gets the app shell
app.get("/{*path}", (req, res) => {
  res.sendFile("index.html", { root: dist });
});

io.on("connection", (socket) => {
  console.log("new socket:", socket.id);

  // entered the chat
  socket.on("CREATED", (data) => {
    const user = { ...data, id: socket.id };
    users = users.filter((u) => u.id !== socket.id).concat(user);
    io.emit("CREATED", user);
  });

  // message to everyone
  socket.on("SEND_MESSAGE", (data) => {
    io.emit("MESSAGE", data);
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
