declare global {
    namespace NodeJS {
        interface ProcessEnv {
            DATABASE_URL: string;
            BETTER_AUTH_SECRET: string;
            BETTER_AUTH_URL: string;
            GOOGLE_GENERATIVE_AI_API_KEY: string;
        }
    }
}

export {};
