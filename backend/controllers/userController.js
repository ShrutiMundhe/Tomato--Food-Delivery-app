import userModel from "../models/userModel.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import validator from "validator";

// Helper function to create token (this was already correct)
const createToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "3d" });
};

// Login user
const loginUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        // Check if user exists
        const user = await userModel.findOne({ email });
        if (!user) {
            // Send a single response for user not found
            return res.status(404).json({ success: false, message: "User not found" });
        }

        // Compare password
        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            // Send a single response for invalid credentials
            return res.status(401).json({ success: false, message: "Invalid Credentials" });
        }

        // Generate token and send a single success response
        const token = createToken(user._id);
        res.status(200).json({ success: true, token });

    } catch (error) {
        console.log(error);
        // Send a single server error response
        res.status(500).json({ success: false, message: "Error during login" });
    }
};

// Register user
const registerUser = async (req, res) => {
    const { name, password, email } = req.body;
    try {
        // Check if user already exists
        const exists = await userModel.findOne({ email });
        if (exists) {
            // 409 Conflict is a good status for an existing user
            return res.status(409).json({ success: false, message: "User Already Exists" });
        }

        // Validate email and password
        if (!validator.isEmail(email)) {
            // 400 Bad Request for invalid input
            return res.status(400).json({ success: false, message: "Please Enter a Valid Email" });
        }
        if (password.length < 8) {
            // 400 Bad Request for weak password
            return res.status(400).json({ success: false, message: "Password must be at least 8 characters" });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new userModel({
            name,
            email,
            password: hashedPassword
        });

        const user = await newUser.save();
        const token = createToken(user._id);

        // Send a single success response. 201 Created is perfect for a new registration.
        res.status(201).json({ success: true, token });

    } catch (error) {
        console.log(error);
        // Send a single server error response
        res.status(500).json({ success: false, message: "Error registering user" });
    }
};

export { loginUser, registerUser };