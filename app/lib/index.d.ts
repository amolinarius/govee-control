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
        data: DiscoveredDevice;
    };
}
interface DiscoveredDevice {
    ip: string;
    /** Usually the IPv6 address of the device */
    device: string;
    sku: string;
    bleVersionHard: string;
    bleVersionSoft: string;
    wifiVersionHard: string;
    wifiVersionSoft: string;
}