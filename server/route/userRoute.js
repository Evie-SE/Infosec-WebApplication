import express from "express";
import { createUser, getAllUsers, getCurrentUser, loginUser, logoutUser } from "../controller/userController.js";

const userRoute = express.Router();

userRoute.post("/auth/register", createUser);
userRoute.post("/auth/login", loginUser);
userRoute.post("/auth/logout", logoutUser);
userRoute.get("/auth/me", getCurrentUser);
userRoute.get("/users", getAllUsers);

export default userRoute;