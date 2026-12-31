import User from "../models/user.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import BlacklistToken from "../models/blacklist.model.js";

dotenv.config();

const isDatabaseUnavailable = (err) =>
  err?.name === "MongoServerSelectionError" ||
  err?.name === "MongoNetworkError" ||
  err?.name === "MongooseError" ||
  /buffering timed out/i.test(err?.message ?? "");

const respondToAuthError = (res, err, action, fallbackMessage) => {
  console.error(
    `[auth] ${action} failed:`,
    err instanceof Error ? err.message : String(err),
  );

  if (err?.code === 11000) {
    return res
      .status(409)
      .json({ message: "An account with this email already exists." });
  }

  if (isDatabaseUnavailable(err)) {
    return res.status(503).json({
      message: "Account services are temporarily unavailable. Please try again shortly.",
    });
  }

  return res.status(500).json({ message: fallbackMessage });
};

export const registerUserController = async (req, res) => {
  try {
    const { name, email, password } = req.body ?? {};

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        message: "Enter your name, email address, and password to continue.",
      });
    }

    const normalizedEmail = email.trim();
    const isUserExists = await User.findOne({ email: normalizedEmail });

    if (isUserExists) {
      return res.status(409).json({
        message: "An account with this email already exists. Try signing in instead.",
      });
    }

    const hash = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hash,
    });

    const token = jwt.sign(
      { id: user._id, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    });

    res.status(201).json({
      message: "User registered successfully",
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    return respondToAuthError(
      res,
      err,
      "Registration",
      "We couldn't create your account. Please try again.",
    );
  }
};

export const loginUserController = async (req, res) => {
  try {
    const { email, password } = req.body ?? {};

    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        message: "Enter your email address and password to continue.",
      });
    }

    const user = await User.findOne({ email: email.trim() });

    if (!user) {
      return res.status(401).json({
        message: "Email or password is incorrect.",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Email or password is incorrect.",
      });
    }

    const token = jwt.sign(
      { id: user._id, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    });

    res.status(200).json({
      message: "User loggedIn successfully",
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    return respondToAuthError(
      res,
      err,
      "Login",
      "We couldn't sign you in. Please try again.",
    );
  }
};

export const logoutUserController = async (req, res) => {
  try {
    const token = req.cookies.token;

    if (token) {
      await BlacklistToken.create({ token });
    }

    res.clearCookie("token");

    return res.status(200).json({
      message: "You have been signed out.",
    });
  } catch (err) {
    return respondToAuthError(
      res,
      err,
      "Logout",
      "We couldn't sign you out. Please try again.",
    );
  }
};

export const userProfileController = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "Your account could not be found. Please sign in again.",
      });
    }

    res.status(200).json({
      message: "Profile fetched successfully",
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    return respondToAuthError(
      res,
      err,
      "Profile lookup",
      "We couldn't load your account. Please try again.",
    );
  }
};
