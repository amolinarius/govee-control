import { ImageOff, Power } from 'lucide-react';
import type { ConnectedDevice } from '@/lib';
import { ChangeEvent } from 'react';
import type { io } from 'socket.io-client';
import { useDebouncedCallback } from 'use-debounce';
import Image from 'next/image';

function DeviceCard({ device: {device:d, state}, socket }: { device: Omit<ConnectedDevice, "socket">, socket: ReturnType<typeof io> }) {
	const onBrightnessChange = (e: ChangeEvent<HTMLInputElement,HTMLInputElement>) => {socket.emit("setbrightness", { device: d.ip, value: parseInt(e.target.value) })};
	const onPowerChange = () => {socket.emit("setpower", { device: d.ip, value: !state.onOff })};
	
	return (
		<div className="card bg-base-100 w-md border border-gray-300 dark:border-gray-700 shadow-lg">
			<div className="card-body">
				<div className="flex flex-row gap-2">
					<div className="w-16 h-16 border border-gray-300 dark:border-gray-700 rounded-lg flex justify-center items-center">
						{
							d.knownDevice ?
							<Image src={d.deviceImage} alt="Device Image" width={64} height={64} className="w-16 h-16" /> :
							<ImageOff />
						}
					</div>
					<div className="flex flex-col justify-center">
						<h2 className="card-title">{d.knownDevice ? d.name : "Unknown Device"}</h2>
						<div className="flex gap-1">
							<div className="badge badge-primary badge-soft badge-outline">{d.sku}</div>
							<div className="badge badge-soft badge-outline">{d.ip}</div>
						</div>
					</div>
				</div>
				<div className="card-actions w-full justify-around items-center">
					<input type="range" className="range range-primary range-xs" min={0} max={100} defaultValue={state.brightness} onChange={useDebouncedCallback(onBrightnessChange, 250)}/>
					<button className="btn btn-primary btn-circle" onClick={onPowerChange}><Power className={state.onOff ? "stroke-white" : "stroke-gray-400"} /></button>
				</div>
			</div>
		</div>
	)
}

export default DeviceCard;