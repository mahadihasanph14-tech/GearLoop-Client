import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";
import { jwt } from "better-auth/plugins";

// Environment Variables
const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB_NAME || "gearloop_db";
const baseURL =
  process.env.BETTER_AUTH_URL ||
  "https://gearloopservice.netlify.app";

const secret = process.env.BETTER_AUTH_SECRET;

// Required Environment Validation
if (!uri) {
  throw new Error("MONGODB_URI is missing");
}

if (!secret) {
  throw new Error("BETTER_AUTH_SECRET is missing");
}

// MongoDB Options
const options = {
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 15000,
};

// Global MongoDB Client Cache
declare global {
  var gearLoopMongoClient: MongoClient | undefined;
}

// Reuse MongoDB Client in Development and Production
export const client =
  globalThis.gearLoopMongoClient ??
  (globalThis.gearLoopMongoClient = new MongoClient(uri, options));

// Database Connection
const db = client.db(dbName);

// Better Auth Configuration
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