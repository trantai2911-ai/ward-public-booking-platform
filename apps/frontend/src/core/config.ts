import { z } from 'zod';

const envSchema = z.object({
  VITE_API_BASE_URL: z.string().default('http://localhost:8000/api/v1'),
  VITE_DEFAULT_TENANT_ID: z.string().default('VN-HCI-P01'),
});

export const env = envSchema.parse({
  VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
  VITE_DEFAULT_TENANT_ID: import.meta.env.VITE_DEFAULT_TENANT_ID,
});
