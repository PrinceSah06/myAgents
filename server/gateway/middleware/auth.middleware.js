import redis from "../../shared/redis/redis.js";
import { AppError } from "../../shared/http/error.js";

const   protect = async (req, res, next) => {
  try {
    const sessionId = req.cookies?.session;

    if (!sessionId) {
      return next(new AppError(401, "SESSION_REQUIRED", "Please sign in to continue"));
    }

    const session = await redis.get(`session-${sessionId}`);

    if (!session) {
      return next(new AppError(401, "SESSION_EXPIRED", "Your session has expired. Please sign in again"));
    }

    req.user = JSON.parse(session);

    next();
  } catch (error) {
    return next(error);
  }
};


 export default protect

