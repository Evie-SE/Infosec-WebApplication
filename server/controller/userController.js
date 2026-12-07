import User from "../model/userModel.js";

const PASSWORD_RULES = [
  { test: (value) => value.length >= 8, label: "at least 8 characters" },
  { test: (value) => /[A-Z]/.test(value), label: "an uppercase letter" },
  { test: (value) => /[a-z]/.test(value), label: "a lowercase letter" },
  { test: (value) => /\d/.test(value), label: "a number" },
  { test: (value) => /[._-]/.test(value), label: "a special character (. _ -)" },
];

function getPasswordError(password) {
  return PASSWORD_RULES.every((rule) => rule.test(password))
    ? ""
    : "Use 8+ characters with an uppercase letter, lowercase letter, number, and a special character (. _ -).";
}

function toSafeUser(user) {
  if (!user) return null;
  return typeof user.toSafeObject === "function" ? user.toSafeObject() : (({ password, ...rest }) => rest)(user.toObject());
}

export const createUser = async (req, res) => {
  try {
    const { username, email, password, role } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ message: "Username, email, and password are required." });
    }

    const passwordError = getPasswordError(String(password));
    if (passwordError) {
      return res.status(400).json({ message: passwordError });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ message: "User with this email already exists." });
    }

    const allowedRole = ["admin", "staff"].includes(role) ? role : "staff";
    const newUser = new User({
      username: String(username).trim(),
      email: normalizedEmail,
      password,
      role: allowedRole,
    });
    const savedUser = await newUser.save();
    const safeUser = toSafeUser(savedUser);

    req.session.userId = savedUser._id.toString();
    req.session.role = savedUser.role;
    res.status(201).json(safeUser);
  } catch (error) {
    res.status(500).json({ errorMessage: error.message });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user || !["admin", "staff"].includes(user.role)) {
      return res.status(401).json({ message: "Incorrect email or password." });
    }

    const ok = await user.comparePassword(String(password));
    if (!ok) {
      return res.status(401).json({ message: "Incorrect email or password." });
    }

    req.session.userId = user._id.toString();
    req.session.role = user.role;
    res.status(200).json(toSafeUser(user));
  } catch (error) {
    res.status(500).json({ errorMessage: error.message });
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    if (!req.session?.userId) {
      return res.status(401).json({ message: "Not authenticated." });
    }
    const user = await User.findById(req.session.userId).select("-password");
    if (!user) {
      req.session.destroy(() => {});
      return res.status(401).json({ message: "Not authenticated." });
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ errorMessage: error.message });
  }
};

export const logoutUser = async (req, res) => {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ message: "Failed to log out." });
    res.clearCookie("sid");
    res.status(200).json({ message: "Logged out." });
  });
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ errorMessage: error.message });
  }
};