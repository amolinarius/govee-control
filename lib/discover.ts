import { createSocket, Socket } from "dgram";
import { networkInterfaces } from "os";
import DeviceLibrary from "./devices";
import type { ConnectedDevice, ScanResponse, ScanResponseData } from ".";

const DISCOVER_ADDRESS = "239.255.255.250";
const DISCOVER_PORT = 4002;

function isScanResponse(value: unknown): value is ScanResponse {
    if (typeof value !== 'object' || value === null || !('msg' in value)) return false;
    const { msg } = value;
    if (typeof msg !== 'object' || msg === null || !('cmd' in msg) || !('data' in msg)) return false;
    if (msg.cmd !== 'scan' || typeof msg.data !== 'object' || msg.data === null) return false;

    const data = msg.data as Partial<ScanResponseData>;
    return typeof data.ip === 'string'
        && typeof data.device === 'string'
        && typeof data.sku === 'string'
        && typeof data.bleVersionHard === 'string'
        && typeof data.bleVersionSoft === 'string'
        && typeof data.wifiVersionHard === 'string'
        && typeof data.wifiVersionSoft === 'string';
}

export default function discover(newDeviceCallback: (device: Omit<ConnectedDevice, "state">) => void) {
    const nets = networkInterfaces();
    const sockets: Socket[] = [];

    //? Edited from https://stackoverflow.com/a/8440736/11186759
    for (const name of Object.keys(nets)) {
        nets[name]?.forEach(net => {
            if (net.family != 'IPv4' || net.internal) return;
            
            const socket = createSocket({ type: 'udp4', reuseAddr: true });
            sockets.push(socket);

            socket.on('error', (error) => { console.warn('[Discovery]', `Socket error on ${net.address}: ${error.message}`) });
            socket.on('message', (msg: Buffer) => {
                let response: unknown;
                try { response = JSON.parse(msg.toString()) }
                catch { return }
                if (!isScanResponse(response)) return;

                const { ip, sku } = response.msg.data;
                const deviceInfo = DeviceLibrary[sku];
                newDeviceCallback({ device: sku in DeviceLibrary ? { ...deviceInfo, knownDevice: true, ip } : { sku, knownDevice: false, ip }, socket });
            });

            socket.bind(DISCOVER_PORT, net.address);
            socket.on('listening', () => {
                socket.setBroadcast(true);
                socket.setMulticastTTL(128);
                socket.addMembership(DISCOVER_ADDRESS);
                const message = JSON.stringify({ msg: {cmd: 'scan', data: {account_topic: 'reserve'}} });
                socket.send(message, 0, message.length, 4001, DISCOVER_ADDRESS);
            });
        });
    }
};