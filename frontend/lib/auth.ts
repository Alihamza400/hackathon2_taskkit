import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { Pool } from "pg";

export const auth = betterAuth({
    database: new Pool({
        connectionString: process.env.DATABASE_URL
    }),
    baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
    secret: "pYn8r7X2m5V8z1C4b9N3m0Q7w4E1r2T5", // Match .env for consistency
    debug: true,
    advanced: {
    },
    emailAndPassword: {
        enabled: true,
    },
    plugins: [nextCookies()],
});
