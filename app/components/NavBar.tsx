"use client";
import { Lightbulb, Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';

function NavBar() {
	const [theme, setTheme] = useState<"light"|"dark"|null>(null);
	
	/* eslint-disable */
	useEffect(() => {
		if (theme != null || typeof window == "undefined") return;
		const darkmode = window.localStorage.getItem("darkmode") ?? "dark";
		setTheme(darkmode.match(/^(?:light|dark)$/) ? darkmode as "light"|"dark" : "dark");
	});
	/* eslint-enable */

	useEffect(() => {
		if (theme == null) return;
		localStorage.setItem("darkmode", theme);
	}, [theme]);

	return (
		<div className="navbar bg-base-200 shadow-sm">
			<div className="navbar-start">
				<a className="btn btn-ghost text-xl"><span className="text-blue-600 dark:text-blue-400">Govee</span> Control</a>
			</div>
			<div className="navbar-center">
				<span className="text-lg font-semibold *:inline"><Lightbulb /> Devices</span>
			</div>
			<div className="navbar-end">
				<button className="btn btn-square btn-ghost">
					<label className="swap swap-rotate">
						<input type="checkbox" className="theme-controller" value="dark" checked={theme != "light"} onChange={() => setTheme(theme == "light" ? "dark" : "light")} />
						<Sun className="swap-off" />
						<Moon className="swap-on" />
					</label>
				</button>
			</div>
		</div>
	)
}

export default NavBar;