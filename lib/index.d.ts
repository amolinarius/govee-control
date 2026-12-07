import type { Socket } from "node:dgram";

interface GoveeDevice {
    ip: string;
    name: string;
    deviceImage: string;
    sku: string;
    state: number;
    supportRazer: boolean;
    supportDreamView: boolean;
    ledCount: number;
    hasVariableLedCount?: boolean;
    usesSubDevices?: boolean;
    subdevices?: Array<{
        name: string;
        ledCount: number;
        size: number[];
        ledNames?: string[];
        ledPositions?: number[][];
    }>;
}

interface ScanResponse {
    msg: {
        cmd: 'scan';
        data: ScanResponseData;
    };
}
interface ScanResponseData {
    ip: string;
    /** Usually the IPv6 address of the device */
    device: string;
    sku: string;
    bleVersionHard: string;
    bleVersionSoft: string;
    wifiVersionHard: string;
    wifiVersionSoft: string;
}

interface ConnectedDevice {
    device: GoveeDevice|string;
    socket: Socket;
}