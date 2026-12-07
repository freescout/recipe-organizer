import { Request, Response } from "express";
import bcrypt from "bcrypt";
import User, { IUser } from "../models/User";
import { generateToken } from "../utils/jwt";
import { clearAuthCookie, setAuthCookie } from "../utils/authCookie";

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(409).json({ message: "User already exists" });
      return;
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create a new user
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
    });

    // Save the user to the database
    const savedUser = (await newUser.save()) as IUser;

    // Generate a JWT token
    const token = generateToken({
      id: savedUser._id.toString(),
      email: savedUser.email,
    });
    setAuthCookie(res, token);

    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: savedUser._id,
        name: savedUser.name,
        email: savedUser.email,
      },
      token,
    });
  } catch (error) {
    const err = error as Error;
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;
    const DUMMY_HASH = "$2b$10$...";

    // Check if user exists
    const user = await User.findOne({ email });
    const match = await bcrypt.compare(
      password,
      user ? user.password : DUMMY_HASH,
    );
    if (!user || !match) {
      res.status(401).json({ message: "Invalid email or password" });
      return;
    }

    const token = generateToken({ id: user._id.toString(), email: user.email });
    setAuthCookie(res, token);
    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
      },
    });
  } catch (error) {
    const err = error as Error;
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// No requireAuth: even with an expired token, logging out must clear the cookie
export const logout = (_req: Request, res: Response): void => {
  clearAuthCookie(res);
  res.status(204).end();
};
