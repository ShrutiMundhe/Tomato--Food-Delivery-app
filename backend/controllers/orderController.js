import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";

const placeOrder = async (req, res) => {
    // Note: Add input validation here for req.body.items, amount, address
    
    try {
        const newOrder = new orderModel({
            // Use the ID from the authenticated user, NOT the request body
            userId: req.user.id,
            items: req.body.items,
            amount: req.body.amount,
            address: req.body.address
        });
        
        await newOrder.save();

        // Use the authenticated user's ID to clear the cart
        await userModel.findByIdAndUpdate(req.user.id, { cartData: {} });

        res.status(200).json({ success: true, message: "Order Placed Successfully" });

    } catch (error) {
        console.log("Error in placeOrder:", error);
        res.status(500).json({ success: false, message: "Error: Unable to place order" });
    }
};

const userOrders = async (req, res) => {
    try {
        // Find orders ONLY for the currently logged-in user
        const orders = await orderModel.find({ userId: req.user.id });
        
        res.status(200).json({ success: true, data: orders });

    } catch (error) {
        console.log("Error in userOrders:", error);
        res.status(500).json({ success: false, message: "Error: Unable to fetch orders" });
    }
};

export { placeOrder, userOrders };