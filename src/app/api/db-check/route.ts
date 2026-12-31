import { NextResponse } from "next/server";
import { client } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = client.db("gearloop_db");

    const ping = await db.command({ ping: 1 });

    const collections = await db.listCollections().toArray();

    const collectionNames = [
      "user",
      "session",
      "account",
      "verification",
    ];

    const indexes: Record<string, string[]> = {};

    for (const name of collectionNames) {
      const exists = collections.some(
        (collection) => collection.name === name
      );

      if (exists) {
        const result = await db
          .collection(name)
          .listIndexes()
          .toArray();

        indexes[name] = result.map((index) => index.name);
      } else {
        indexes[name] = ["Collection not found"];
      }
    }

    return NextResponse.json({
      success: true,
      ping: ping.ok,
      database: "gearloop_db",
      collections: indexes,
    });
  } catch (error) {
    console.error("MongoDB Diagnostic Error:", error);

    return NextResponse.json(
      {
        success: false,
        errorName:
          error instanceof Error ? error.name : "Unknown Error",
        message:
          error instanceof Error ? error.message : "Unknown Error",
      },
      { status: 500 }
    );
  }
}