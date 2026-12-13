import { createServer } from "node:http";
import next from "next";
import { Server, Socket } from "socket.io";
import GoveeController from "./lib/main";

//? From https://socket.io/how-to/use-with-nextjs
const dev = process.env.NODE_ENV !== "production";
const hostname = "localhost";
const port = 4004;
const app = next({ dev, hostname, port });
const handler = app.getRequestHandler();

app.prepare().then(() => {
	const httpServer = createServer(handler);
	const io = new Server(httpServer);
	const controller = new GoveeController();
	const sockets: Socket[] = [];
	controller.startDiscovery(({ device, socket, state }) => { //? Automatically start scanning devices
		console.log("[Socket] Discovered new device");
		sockets.forEach(s => s.emit("newdevice", { device, state }));
		socket.close(); //? We don't need it for now
	});

	io.on("connection", socket => {
		console.log("[Socket] Client connected");
		socket.emit("connection");
		
		socket.on("discover", () => {
			const socketId = sockets.push(socket) - 1;
			controller.devices.forEach(({ device, state }) => socket.emit("newdevice", { device, state })); //? Pulls every device found before connection from controller's cache
			socket.on("disconnect", () => sockets.splice(socketId, 1));
		});
	});

	httpServer.once("error", (err) => {
		console.error(err);
		process.exit(1);
	}).listen(port, () => console.log(`> Ready on http://${hostname}:${port}`));
});