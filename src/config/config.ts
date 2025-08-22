import { Logger } from '@nestjs/common';
import joi from 'joi';
import 'dotenv/config';

interface EnvVars {
  PORT: number;
  DATABASE_URL: string;
}

const logger = new Logger('Config');
const envSchema = joi.object({
  PORT: joi.number().required(),
  DATABASE_URL: joi.string().uri().required(),
});

const { error, value } = envSchema.validate(process.env, {
  allowUnknown: true,
  abortEarly: false,
});

if (error) {
  logger.error('Invalid environment variables:', error.message);
  process.exit(1);
}

const envVars: EnvVars = value as EnvVars;

export const config = {
  PORT: envVars.PORT,
  DATABASE_URL: envVars.DATABASE_URL,
};
