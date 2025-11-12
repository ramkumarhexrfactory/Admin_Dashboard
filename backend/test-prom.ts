// test-prom.ts
import client from 'prom-client';

const c = new client.Counter({ name: 'my_counter', help: 'test' });
c.inc();

console.log('✅ prom-client with TypeScript works!');