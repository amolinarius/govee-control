"use client";
import { useEffect, useRef, useState } from "react";
import { prefix } from "../utils";
import { io } from "socket.io-client";
import type { GoveeDevice } from "@/lib";

function DevicesScreen() {
    const [devices, setDevices] = useState<(GoveeDevice|string)[]>([]);
    const effectRan = useRef(false); //? Prevents React from discovering devices in Development Strict Mode - see https://stackoverflow.com/questions/72238175/why-useeffect-running-twice-and-how-to-handle-it-well-in-react

    useEffect(() => {
        if (!effectRan.current && process.env.NODE_ENV == "development") return () => { effectRan.current = true };
        
        const socket = io();
        socket.on("connection", () => console.log(...prefix("Socket", "blue"), "Connected to socket"));
        socket.on("newdevice", (device: GoveeDevice|string) => {
                console.log(...prefix("Discovery", "green"), `Discovered a new device:`, device);
                setDevices(old => [...old, device]);
        })
        socket.emit("discover");
    }, []);

    return (
        devices.length == 0 ?
        <div>Loading Devices</div> :
        devices.map((d,i) => (
            <div className="card bg-base-100 w-96 border border-gray-300 dark:border-gray-700 shadow-lg" key={i}>
                <div className="card-body">
                    <h2 className="card-title">{typeof d == "string" ? d : d.name}</h2>
                    {
                        typeof d == "string" ?
                        <p>We couldn&apos;t find any information about this device</p> :
                        <>
                            <div><b>IP:</b> {d.ip}</div>
                            <div><b>SKU:</b> {d.sku}</div>
                        </>
                    }
                    <div className="card-actions justify-end">
                    <button className="btn btn-primary">View</button>
                    </div>
                </div>
            </div>
        ))
    )
}

export default DevicesScreen;