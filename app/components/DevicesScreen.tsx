"use client";
import { useEffect, useRef, useState } from "react";
import { prefix } from "../utils";
import { io } from "socket.io-client";
import type { ConnectedDevice, DeviceState } from "@/lib";
import DeviceCard from "./DeviceCard";

function DevicesScreen() {
	const [devices, setDevices] = useState<Omit<ConnectedDevice,"socket">[]>([]);
	const effectRan = useRef(false); //? Prevents React from discovering devices in Development Strict Mode - see https://stackoverflow.com/questions/72238175/why-useeffect-running-twice-and-how-to-handle-it-well-in-react
	const [socket, setSocket] = useState<ReturnType<typeof io>>();

	useEffect(() => {
		if (!effectRan.current && process.env.NODE_ENV == "development") return () => { effectRan.current = true };
		
		const s = io();
		s.on("connection", () => console.log(...prefix("Socket", "blue"), "Connected to socket"));
		s.on("newdevice", (device: Omit<ConnectedDevice,"socket">) => {
			console.log(...prefix("Discovery", "green"), `Discovered a new device:`, device);
			setDevices(old => [...old, device]);
		});
		s.on("updatestate", ({device: ip, newState}: {device: string, newState: DeviceState}) => {
			console.log(...prefix("Socket", "blue"), `Updated status of device ${ip}:`, newState);
			setDevices(current => current.map(d => d.device.ip == ip ? {...d, state: newState} : d));
		});
		s.emit("discover");
		setSocket(s);
	}, []);

	return (
		devices.length == 0 || typeof socket == "undefined" ?
		<div>Loading Devices</div> :
		devices.map((device, i) => <DeviceCard device={device} socket={socket} key={i}/>)
	)
}

export default DevicesScreen;