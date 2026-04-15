import { defineConfig } from '@prisma/config';

export default defineConfig({
  datasource: {
    // This is where the connection URL lives now
    url: process.env.DATABASE_URL,
  },
});