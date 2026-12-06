import discover from "@/app/lib/discover";
import { NextResponse } from "next/server";

export async function GET() {
    const devices = await discover();
    return NextResponse.json(devices);
}