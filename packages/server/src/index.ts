import { createServer } from './app.ts';

const port = Number(process.env.PORT ?? 2567);
await createServer().listen(port);
console.log(`Night Bazaar listening on http://localhost:${port}`);
