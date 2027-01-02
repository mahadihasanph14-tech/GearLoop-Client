import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";
import { jwt } from "better-auth/plugins";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB_NAME || "gearloop_db";

const baseURL =
  process.env.BETTER_AUTH_URL ||
  "https://gearloopservice.netlify.app";

const secret = process.env.BETTER_AUTH_SECRET;

if (!uri) {
  throw new Error("MONGODB_URI is missing");
}

if (!secret) {
  throw new Error("BETTER_AUTH_SECRET is missing");
}

// Reuse MongoDB connection across serverless invocations
const globalForMongo = globalThis as typeof globalThis & {
  gearloopMongoClient?: MongoClient;
  gearloopMongoPromise?: Promise<MongoClient>;
};

export const client =
  globalForMongo.gearloopMongoClient ??
  new MongoClient(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 15000,
  });

globalForMongo.gearloopMongoClient = client;

// Establish connection before initializing Better Auth
if (!globalForMongo.gearloopMongoPromise) {
  globalForMongo.gearloopMongoPromise = client.connect();
}

await globalForMongo.gearloopMongoPromise;

const db = client.db(dbName);

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),

  baseURL,

  secret,

  trustedOrigins: [
    baseURL,
    "http://localhost:3000",
  ],

  emailAndPassword: {
    enabled: true,
  },

  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "Customer",
        input: false,
      },
    },
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },

  plugins: [
    jwt({
      jwt: {
        definePayload: ({ user }) => ({
          email: user.email,
          name: user.name,
          role: user.role,
        }),
      },
    }),
  ],
});