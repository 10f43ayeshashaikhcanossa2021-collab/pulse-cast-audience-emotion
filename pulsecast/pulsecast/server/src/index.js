require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const { initSocket } = require("./socket");

const app = express();
const server = http.createServer(app);

app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173" }));
app.use(express.json());

app.get("/health", (req, res) => res.json({ status: "ok" }));

initSocket(server);

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`PulseCast server running on port ${PORT}`));