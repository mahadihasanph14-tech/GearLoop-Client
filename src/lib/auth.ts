import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";
import { jwt } from "better-auth/plugins";

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("MONGODB_URI is missing");
}

const options = {
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 10000,
};

declare global {
  var gearLoopMongoClient: MongoClient | undefined;
}

export const client =
  process.env.NODE_ENV === "development"
    ? (globalThis.gearLoopMongoClient ??=
        new MongoClient(uri, options))
    : new MongoClient(uri, options);

const db = client.db("gearloop_db");

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),

  baseURL: "https://gearloopservice.netlify.app",

  secret: process.env.BETTER_AUTH_SECRET,

  trustedOrigins: [
    "https://gearloopservice.netlify.app",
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