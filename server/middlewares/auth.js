import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Authentication required. Please log in." });
    }

    if (!process.env.JWT_SECRET) {
      console.error("[auth] JWT_SECRET is not configured");
      return res.status(503).json({ message: "Authentication service unavailable" });
    }

    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: "Session invalid. Account may have been removed. Please register again." });
    }
    if (!user.isActive) {
      return res.status(403).json({ message: "Account deactivated. Contact hospital administration." });
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Session expired. Please log in again.", code: "TOKEN_EXPIRED" });
    }
    if (err.name === "JsonWebTokenError") {
      return res.status(401).json({ message: "Invalid session token. Please log in again.", code: "TOKEN_INVALID" });
    }
    return res.status(401).json({ message: "Authentication failed. Please log in again." });
  }
};

export const optionalAuth = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (header?.startsWith("Bearer ") && process.env.JWT_SECRET) {
      const token = header.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
      const user = await User.findById(decoded.id);
      if (user?.isActive) req.user = user;
    }
  } catch {
    req.user = null;
  }
  next();
};

export const adminOnly = (req, res, next) => {
  const role = req.user?.role;
  if (role !== "administrator" && role !== "admin") {
    return res.status(403).json({ message: "Administrator access required" });
  }
  next();
};
