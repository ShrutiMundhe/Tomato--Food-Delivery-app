import jwt from "jsonwebtoken";

const authMiddleware = async (req, res, next) => {
    // 1. Look for the standard "Authorization" header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        // 2. Send a 401 status code for missing/malformed token
        return res.status(401).json({ success: false, message: "Not Authorized. Please login again." });
    }

    // 3. Extract the token from "Bearer <token>"
    const token = authHeader.split(' ')[1];

    try {
        const token_decode = jwt.verify(token, process.env.JWT_SECRET);
        req.body.userId = token_decode.id;
        next();
    } catch (error) {
        console.log(error);
        // 4. Send a 401 status for any verification errors
        res.status(401).json({ success: false, message: "Error: Invalid Token" });
    }
};

export default authMiddleware;