import express from "express";
import { body } from "express-validator";
import { login, register } from "../controller/authController.js";

const authRoutes = express.Router();

const registerValidation = [
  body("name")
    .trim()
    .isLength({ min: 2 })
    .withMessage("Name must be at least 2 characters"),
  body("email").isEmail().withMessage("Please provide a valid email"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
];

const loginValidation = [
  body("email").isEmail().withMessage("Please provide a valid email"),
  body("password").notEmpty().withMessage("Password is required"),
];

authRoutes.post("/register", registerValidation, register);
authRoutes.post("/login", loginValidation, login);

export default authRoutes;
