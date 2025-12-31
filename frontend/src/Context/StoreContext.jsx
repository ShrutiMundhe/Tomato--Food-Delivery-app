import { createContext, useCallback, useEffect, useState } from "react";
import axios from "axios";

export const StoreContext = createContext(null);

const StoreContextProvider = (props) => {
    const [cartItems, setCartItems] = useState({});
    const url = "http://localhost:4000";
    const [token, setToken] = useState("");
    const [food_list, setFoodList] = useState([]);

    // --- CART LOGIC ---

    const addToCart = useCallback(async (itemId) => {
        // Optimistic UI update
        const originalCart = { ...cartItems };
        setCartItems((prev) => ({
            ...prev,
            [itemId]: (prev[itemId] || 0) + 1,
        }));

        if (token) {
            try {
                // ✅ FIX: Using correct 'Authorization' header
                await axios.post(
                    `${url}/api/cart/add`,
                    { itemId },
                    { headers: { Authorization: `Bearer ${token}` } }
                );
            } catch (err) {
                // ✅ FIX: Reverting state on API error
                console.error("Failed to add to cart:", err);
                setCartItems(originalCart); // Revert to original state
            }
        }
    }, [token, cartItems]); // Include dependencies

    const removeFromCart = useCallback(async (itemId) => {
        // Optimistic UI update
        const originalCart = { ...cartItems };
        setCartItems((prev) => {
            const updated = { ...prev };
            if (updated[itemId] > 1) {
                updated[itemId] -= 1;
            } else {
                delete updated[itemId];
            }
            return updated;
        });

        if (token) {
            try {
                // ✅ FIX: Added missing API call with correct header
                await axios.post(
                    `${url}/api/cart/remove`,
                    { itemId },
                    { headers: { Authorization: `Bearer ${token}` } }
                );
            } catch (err) {
                // ✅ FIX: Reverting state on API error
                console.error("Failed to remove from cart:", err);
                setCartItems(originalCart); // Revert to original state
            }
        }
    }, [token, cartItems]);

    // --- DATA FETCHING ---

    const fetchFoodList = async () => {
        try {
            const response = await axios.get(`${url}/api/food/list`);
            if (response.data.success) {
                setFoodList(response.data.data);
            }
        } catch (err) {
            console.error("Failed to fetch food list:", err);
        }
    };

    // ✅ FIX: New function to load user's cart from DB
    const loadCartData = useCallback(async (token) => {
        try {
            const response = await axios.post(
                `${url}/api/cart/get`,
                {}, // No body needed for a GET cart request
                { headers: { Authorization: `Bearer ${token}` } }
            );
            if (response.data.success) {
                setCartItems(response.data.cartData);
            }
        } catch (err) {
            console.error("Failed to load cart data:", err);
        }
    }, []); // No dependencies as it's a stable function reference

    // --- UTILITY ---

    const getTotalCartAmount = () => {
        let totalAmount = 0;
        // ✅ FIX: More efficient calculation using a Map for O(1) lookups
        const foodMap = new Map(food_list.map(item => [item._id.toString(), item]));

        for (const item in cartItems) {
            if (cartItems[item] > 0) {
                const itemInfo = foodMap.get(item);
                if (itemInfo) {
                    totalAmount += itemInfo.price * cartItems[item];
                }
            }
        }
        return totalAmount;
    };

    // --- EFFECT HOOK ---

    useEffect(() => {
        async function loadData() {
            await fetchFoodList();
            const storedToken = localStorage.getItem("token");
            if (storedToken) {
                setToken(storedToken);
                // ✅ FIX: Load the user's cart after finding the token
                await loadCartData(storedToken);
            }
        }
        loadData();
    }, [loadCartData]); // loadCartData is memoized by useCallback

    // --- CONTEXT VALUE ---

    const contextValue = {
        food_list,
        cartItems,
        addToCart,
        removeFromCart,
        getTotalCartAmount,
        url,
        token,
        setToken,
    };

    return (
        <StoreContext.Provider value={contextValue}>
            {props.children}
        </StoreContext.Provider>
    );
};

export default StoreContextProvider;