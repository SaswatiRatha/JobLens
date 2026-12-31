import express from "express";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import authRouter from "./routes/auth.routes.js";
import cors from "cors";
import interviewRouter from "./routes/interview.routes.js";

dotenv.config();
const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use("/api/auth", authRouter);
app.use("/api/interview", interviewRouter);

app.use((req, res) => {
  res.status(404).json({ message: "The requested endpoint was not found." });
});

app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const error = err instanceof Error ? err : new Error(String(err));
  console.error(
    `[api] ${req.method} ${req.path} failed:`,
    error.message,
  );

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Please send valid JSON." });
  }

  if (error.code === "LIMIT_FILE_SIZE") {
    return res
      .status(413)
      .json({ message: "Your PDF must be 3 MB or smaller." });
  }

  if (error.message === "Only PDF files are allowed") {
    return res.status(400).json({ message: "Please upload a PDF file." });
  }

  if (error.name === "MulterError") {
    return res
      .status(400)
      .json({ message: "We couldn't process the uploaded file." });
  }

  if (
    error.name === "MongoServerSelectionError" ||
    error.name === "MongoNetworkError" ||
    /buffering timed out/i.test(error.message)
  ) {
    return res.status(503).json({
      message: "A required service is temporarily unavailable. Please try again shortly.",
    });
  }

  const statusCode = error.statusCode ?? error.status;
  const isClientError = statusCode >= 400 && statusCode < 500;

  return res
    .status(isClientError ? statusCode : 500)
    .json({
      message:
        isClientError
          ? "We couldn't process that request. Please check it and try again."
          : "Something went wrong on our end. Please try again shortly.",
    });
});

export default app;
