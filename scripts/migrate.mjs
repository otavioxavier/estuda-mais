import fs from "node:fs";
import pg from "pg";
import { betterAuth } from "better-auth";
import { getMigrations } from "better-auth/db/migration";

const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
});

const options = {
    database: pool,
    emailAndPassword: {
        enabled: true,
        autoSignIn: true,
    },
    user: {
        additionalFields: {
            termo: {
                type: "boolean",
                required: true,
                defaultValue: false,
                input: true,
            },
        },
    },
};

const { runMigrations } = await getMigrations(options);
await runMigrations();
await pool.query(fs.readFileSync(new URL("./app-schema.sql", import.meta.url), "utf8"));
await pool.end();
console.log("schema ok");
