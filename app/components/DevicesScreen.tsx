"use client";
import { useEffect, useRef, useState } from "react";
import { prefix } from "../utils";
import { io } from "socket.io-client";
import type { ConnectedDevice } from "@/lib";
import { Power } from "lucide-react";

function DevicesScreen() {
    const [devices, setDevices] = useState<Omit<ConnectedDevice,"socket">[]>([]);
    const effectRan = useRef(false); //? Prevents React from discovering devices in Development Strict Mode - see https://stackoverflow.com/questions/72238175/why-useeffect-running-twice-and-how-to-handle-it-well-in-react

    useEffect(() => {
        if (!effectRan.current && process.env.NODE_ENV == "development") return () => { effectRan.current = true };
        
        const socket = io();
        socket.on("connection", () => console.log(...prefix("Socket", "blue"), "Connected to socket"));
        socket.on("newdevice", (device: Omit<ConnectedDevice,"socket">) => {
                console.log(...prefix("Discovery", "green"), `Discovered a new device:`, device);
                setDevices(old => [...old, device]);
        })
        socket.emit("discover");
    }, []);

    return (
        devices.length == 0 ?
        <div>Loading Devices</div> :
        devices.map(({ device: d, state }, i) => (
            <div className="card bg-base-100 w-96 border border-gray-300 dark:border-gray-700 shadow-lg" key={i}>
                <div className="card-body">
                    <h2 className="card-title">{d.knownDevice ? d.name : d.sku}</h2>
                    <div><b>IP:</b> {d.ip}</div>
                    <div><b>SKU:</b> {d.sku}</div>
                    <div className="card-actions justify-end">
                    <button className="btn btn-primary btn-circle"><Power className={state.onOff ? "stroke-white" : "stroke-gray-400"} /></button>
                    </div>
                </div>
            </div>
        ))
    )
}

export default DevicesScreen;