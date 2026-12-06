"use client";
import { useEffect, useRef, useState } from "react";
import { prefix } from "../utils";

function DevicesScreen() {
    const [devices, setDevices] = useState<(GoveeDevice|string)[] | undefined>(undefined);
    const effectRan = useRef(false); //? Prevents React from discovering devices in Development Strict Mode - see https://stackoverflow.com/questions/72238175/why-useeffect-running-twice-and-how-to-handle-it-well-in-react

    useEffect(() => {
        if (!effectRan.current && process.env.NODE_ENV == "development") return () => { effectRan.current = true };
        fetch("/api/discover").then(r => r.json()).then((d: (GoveeDevice|string)[]) => {
            console.group(...prefix("Discovery", "green"), `Discovered ${d.length} device${d.length != 1 ? "s" : ""}`);
            d.forEach(device => console.log(device));
            console.groupEnd();

            setDevices(d);
        })
    }, []);

    return (
        typeof devices == "undefined" ?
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