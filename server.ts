import { createServer } from "node:http";
import next from "next";
import { Server } from "socket.io";
import discover from "./lib/discover";

//? From https://socket.io/how-to/use-with-nextjs
const dev = process.env.NODE_ENV !== "production";
const hostname = "localhost";
const port = 4004;
const app = next({ dev, hostname, port });
const handler = app.getRequestHandler();

app.prepare().then(() => {
	const httpServer = createServer(handler);
	const io = new Server(httpServer);

	io.on("connection", socket => {
		console.log("[Socket] Client connected");
		socket.emit("connection");
		socket.on("discover", () => {
			console.log("[Socket] Starting discovery...")
			discover(({ device, socket: s }) => {
				console.log("[Socket] Discovered new device");
				socket.emit("newdevice", device);
				s.close(); //? We don't need it for now
			});
		});
	})

	httpServer.once("error", (err) => {
		console.error(err);
		process.exit(1);
	})
	.listen(port, () => console.log(`> Ready on http://${hostname}:${port}`));
});