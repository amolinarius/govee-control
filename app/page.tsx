import DevicesScreen from "./components/DevicesScreen";
import NavBar from "./components/NavBar";

export default function Home() {
	return (
		<div className="min-h-full">
			<NavBar />
			<div className="flex justify-center items-center min-h-[calc(100vh-4rem)]">
				<DevicesScreen />
			</div>
		</div>
	);
}
