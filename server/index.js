import express from "express"
import mongoose from "mongoose"
import bodyParser from "body-parser"
import dotenv from "dotenv"
import cors from "cors"
import session from "express-session"
import MongoStore from "connect-mongo"

import productRoute from "./route/productRoute.js";
import userRoute from "./route/userRoute.js";
import brandRoute from "./route/brandRoute.js";
import orderRoute from "./route/orderRoute.js";
import categoryRoute from "./route/categoryRoute.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const MONGOURL = process.env.MONGO_URL;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";
const SESSION_SECRET = process.env.SESSION_SECRET || "dev-session-secret-change-me";
const isProduction = process.env.NODE_ENV === "production";

app.set("trust proxy", 1);
app.use(cors({
  origin: CLIENT_URL,
  credentials: true,
}));
app.use(bodyParser.json());
app.use(express.json());
app.use(session({
  name: "sid",
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: MONGOURL,
    collectionName: "sessions",
    ttl: 60 * 60 * 24 * 7,
  }),
  cookie: {
    httpOnly: true,
    sameSite: isProduction ? "none" : "lax",
    secure: isProduction,
    maxAge: 1000 * 60 * 60 * 24 * 7,
  },
}));

const requireAuth = (req, res, next) => {
  const publicPaths = new Set([
    "/auth/login",
    "/auth/register",
    "/auth/logout",
    "/auth/me",
  ]);
  if (publicPaths.has(req.path)) return next();
  if (req.session?.userId) return next();
  return res.status(401).json({ message: "Authentication required." });
};

app.use("/api", requireAuth);
app.use("/api", productRoute);
app.use("/api", userRoute);
app.use("/api", brandRoute);
app.use("/api", orderRoute);
app.use("/api", categoryRoute);

mongoose
  .connect(MONGOURL)
  .then(() => {
    console.log("DB connected successfully...");
    app.listen(PORT, () => {
      console.log(`Server is running on port: ${PORT}`)
    })
  })
  .catch((error) => console.log(error));

