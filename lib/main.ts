import { ConnectedDevice, DeviceState } from ".";
import discover from "./discover";

const DEVICE_PORT = 4003;

interface DeviceStateResponse {
	msg: {
		cmd: "devStatus";
		data: Omit<DeviceState, "onOff"> & {onOff: number};
	}
}

const isDeviceState = (obj: object): obj is DeviceStateResponse => {
	if (typeof obj != "object" || obj == null || !("msg" in obj)) return false;
	const { msg } = obj;

	return typeof msg == "object" && msg != null
		&& "cmd" in msg && msg.cmd == "devStatus"
		&& "data" in msg && typeof msg.data == "object" && msg.data != null
		&& "onOff" in msg.data && (msg.data.onOff == 0 || msg.data.onOff == 1)
		&& "brightness" in msg.data && typeof msg.data.brightness == "number" && msg.data.brightness >= 0 && msg.data.brightness <= 100
		&& "color" in msg.data && typeof msg.data.color == "object" && msg.data.color != null
		&& "r" in msg.data.color && typeof msg.data.color.r == "number" && msg.data.color.r >= 0 && msg.data.color.r <= 255
		&& "g" in msg.data.color && typeof msg.data.color.g == "number" && msg.data.color.g >= 0 && msg.data.color.g <= 255
		&& "b" in msg.data.color && typeof msg.data.color.b == "number" && msg.data.color.b >= 0 && msg.data.color.b <= 255
		&& "colorTemInKelvin" in msg.data && typeof msg.data.colorTemInKelvin == "number" && msg.data.colorTemInKelvin >= 0;
}

export default class GoveeController {
	devices: ConnectedDevice[] = [];
	onStateChange?: (device: ConnectedDevice, newState: DeviceState) => void;
	private discovering: boolean = false;
	
	getDeviceByIp(ip: string): ConnectedDevice {
		const device = this.devices.find(d => d.device.ip == ip);
		if (typeof device == "undefined") throw new Error(`Device with ip "${ip}" not found`);
		return device;
	}

	startDiscovery(onNewDevice?: (device: ConnectedDevice) => void) {
		if (!this.discovering) this.discovering = true;
		else throw new Error("Discovery is already running");

		discover(async d => {
			console.log("[Discovery] Found new device, querying state...")
			const state = await this.getDeviceState(d);
			const newDevice = { ...d, state };
			this.devices.push(newDevice);
			if (typeof onNewDevice != "undefined") onNewDevice(newDevice);
		});
	}
	async getDeviceState(device: Omit<ConnectedDevice, "state">): Promise<DeviceState> {
		return new Promise((resolve, reject) => {
			const onMessage = (message: Buffer) => {
				const json: object = JSON.parse(message.toString("utf-8"));
				if (!isDeviceState(json)) return;
				device.socket.off("message", onMessage);
				const { data: state } = json.msg;
				resolve({ ...state, onOff: !!state.onOff });
			};
			device.socket.on("message", onMessage);
			this.sendPacket(device, "devStatus", {}).catch(err => reject(err));
		});
	}
	async updateDeviceState(device: ConnectedDevice): Promise<DeviceState> {
		const newState = await this.getDeviceState(device);
		if (device.state != newState) {
			this.devices = this.devices.map(d => d.device.ip == device.device.ip ? {...d, state: newState} : d);
			if (typeof this.onStateChange != "undefined") this.onStateChange(device, newState);
		}
		return newState;
	}
	async setBrightness(device: ConnectedDevice, value: number): Promise<void> {
		await this.sendPacket(device, "brightness", { value });
		return new Promise(resolve => {
			setTimeout(() => {this.updateDeviceState(device).then(() => resolve())}, 100);
		});
	}
	async setPower(device: ConnectedDevice, value: boolean): Promise<void> {
		await this.sendPacket(device, "turn", { value: +value });
		return new Promise(resolve => {
			setTimeout(() => {this.updateDeviceState(device).then(() => resolve())}, 100);
		});
	}

	private sendPacket({ device, socket }: Omit<ConnectedDevice, "state">, command: string, data: object): Promise<void> {
		return new Promise((resolve, reject) => {
			socket.send(Buffer.from(JSON.stringify({msg: { cmd: command, data }})), DEVICE_PORT, device.ip, error => (error ? reject(error) : resolve()));
		})
	}
}