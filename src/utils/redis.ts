import Redis from "ioredis";
import config from "@/config";
import logger from "@/utils/logger";

export const redis = new Redis(config.REDIS_URL, {
  retryStrategy: (times) => {
    const delay = Math.min(times * 100, 3000);
    return delay;
  },
  maxRetriesPerRequest: 3,
});

redis.on("connect", () => {
  logger.info("Redis connected");
});

redis.on("error", (err) => {
  logger.error("Redis connection error:", err);
});

// create a new Redis instance for the subscriber
// because the subscriber needs to be able to connect to the same Redis instance as the publisher
export const redisSub = new Redis(config.REDIS_URL);