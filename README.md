# 💡 Govee Control

A Next.js webapp to control your Govee devices on LAN

## 📄 Structure

This app has a basic Next.js app layout.  
All pages are in the `app/` folder and the device controlling logic is in `app/lib/`.

## ⬇️ Installation

To install this repository, just:
- Install Node.js with `npm`
- Clone this repository
- Run `npm ci` to install all required dependencies
- Start development server with `npm run dev`
- OR start production server with `npm run build && npm start`

> [!NOTE]
> Make sure you only run this locally and don't host it because Govee logic is ran server-side.  
> Hosting this on another network will scan the host network instead of the client network.  
> This can be useful in case you want to host the panel locally and access it from other devices