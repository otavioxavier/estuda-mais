import fs from "node:fs";

const source = new URL("../node_modules/better-auth/node_modules/zod", import.meta.url);
const target = new URL("../node_modules/@better-auth/infra/node_modules/zod", import.meta.url);

if (!fs.existsSync(source)) {
    console.warn("zod 4 do better-auth não encontrado; o plugin de infra pode falhar.");
    process.exit(0);
}

fs.mkdirSync(new URL(".", target), { recursive: true });
fs.cpSync(source, target, { recursive: true });
