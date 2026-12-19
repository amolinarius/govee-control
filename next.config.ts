import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	/* config options here */
	cacheComponents: true,
	partialPrefetching: true,
	turbopack: {
		rules: {
			"*.css": {
				loaders: ["@tailwindcss/turbopack"],
				as: "*.css",
			},
		},
	},
	agentRules: false,
	experimental: {
		agentUpgrade: false
	},
	images: {
		remotePatterns: [new URL("https://assets.signalrgb.com/devices/brands/govee/**")]
	}
};

export default nextConfig;
