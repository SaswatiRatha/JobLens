import jwt from "jsonwebtoken";
import BlacklistToken from "../models/blacklist.model.js";

export const userAuth = async (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({
        message: "Please sign in to continue.",
      });
    }

    const isTokenBlacklisted = await BlacklistToken.findOne({ token });

    if (isTokenBlacklisted) {
      return res.status(401).json({
        message: "Your session has ended. Please sign in again.",
      });
    }

    const decoded = await jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded;

    next();
  } catch (err) {
    if (err instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({
        message: "Your session has expired. Please sign in again.",
      });
    }

    console.error("[auth] Session verification failed:", err.message);
    if (
      err.name === "MongoServerSelectionError" ||
      err.name === "MongoNetworkError" ||
      /buffering timed out/i.test(err.message)
    ) {
      return res.status(503).json({
        message: "Sign-in services are temporarily unavailable. Please try again shortly.",
      });
    }

    return res.status(500).json({
      message: "We couldn't verify your session. Please try again.",
    });
  }
};
