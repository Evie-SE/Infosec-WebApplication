import express from "express";
import { createBrand, getAllBrands } from "../controller/brandController.js";

const brandRoute = express.Router();

brandRoute.post("/brand", createBrand);
brandRoute.get("/brands", getAllBrands); 

export default brandRoute;