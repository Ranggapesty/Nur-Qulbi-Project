import os from "node:os";
import path from "node:path";

process.env.NODE_ENV = "test";
process.env.DATABASE_URL = "postgresql://test:test@localhost:5432/nurqulbi_test";
process.env.JWT_SECRET = "test-jwt-secret-key-at-least-32-characters";
process.env.JWT_EXPIRES_IN = "1d";
process.env.UPLOAD_DIR = path.join(os.tmpdir(), `nurqulbi-vitest-uploads-${process.pid}`);
process.env.CORS_ORIGIN = "http://localhost:3000";
