import { ConnectedDevice } from ".";
import discover from "./discover";

export default class GoveeController {
	devices: ConnectedDevice[] = [];
	private discovering: boolean = false;
	
	startDiscovery(onNewDevice?: (device: ConnectedDevice) => void) {
		if (!this.discovering) this.discovering = true;
		else throw new Error("Discovery is already running");

		discover(newDevice => {
			this.devices.push(newDevice);
			if (typeof onNewDevice != "undefined") onNewDevice(newDevice);
		});
	}
}