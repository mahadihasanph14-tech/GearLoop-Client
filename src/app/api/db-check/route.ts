import { NextResponse } from "next/server";
import { client } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const dbName = process.env.MONGODB_DB_NAME || "gearloop_db";

    const db = client.db(dbName);

    const ping = await db.command({ ping: 1 });

    return NextResponse.json({
      success: true,
      ping: ping.ok,
      database: dbName,
      message: "Auth MongoClient connection successful",
    });
  } catch (error) {
    console.error("Auth MongoClient Test:", error);

    return NextResponse.json(
      {
        success: false,
        errorName: error instanceof Error ? error.name : "Unknown",
        message: error instanceof Error ? error.message : "Unknown",
      },
      { status: 500 }
    );
  }
}