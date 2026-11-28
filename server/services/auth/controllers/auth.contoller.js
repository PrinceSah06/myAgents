import { getAuth } from "firebase-admin/auth";
import { app } from "../config/firebase.js";
import User from "../models/user.model.js";
import redis from "../../../shared/redis/redis.js";
import { AppError, asyncHandler, sendSuccess } from "../../../shared/http/error.js";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
};

export const login = asyncHandler(async (req, res) => {
  const { token } = req.body;
  if (typeof token !== "string" || !token) {
    throw new AppError(400, "VALIDATION_ERROR", "Firebase token is required");
  }
  const decoded = await getAuth(app).verifyIdToken(token);
  let user = await User.findOne({ firebaseUid: decoded.uid });
  if (!user) {
    user = await User.create({ firebaseUid: decoded.uid, name: decoded.name, email: decoded.email, avatar: decoded.picture });
  }
  const sessionId = crypto.randomUUID();
  await redis.set(
    `session-${sessionId}`,
    JSON.stringify({ userId: user._id, name: user.name, email: user.email, avatar: user.avatar }),
    "EX",
    7 * 24 * 60 * 60,
  );
  res.cookie("session", sessionId, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });
  return sendSuccess(res, user);
});

export const logOut = asyncHandler(async (req, res) => {
  const sessionId = req.cookies?.session;
  if (sessionId) await redis.del(`session-${sessionId}`);
  res.clearCookie("session", cookieOptions);
  return sendSuccess(res, null, { message: "Logged out successfully" });
});
