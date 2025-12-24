import React, { useState, useEffect } from "react";
import axios from "axios";
import "./POS.css";

const POS = () => {
  const BASE_URL = import.meta.env.VITE_API_URL || "https://localhost:7088";

  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [cart, setCart] = useState([]);
  const [orderType, setOrderType] = useState("Dining");
  const [customerName, setCustomerName] = useState("Walking Customer");
  const [discount, setDiscount] = useState(0);
  const [search, setSearch] = useState("");
  const [showCart, setShowCart] = useState(false);
  const [foodItems, setFoodItems] = useState([]);

  const API_FOOD = `${BASE_URL}/api/fooditems`;
  const API_CATEGORY = `${BASE_URL}/api/category`;
  const API_ORDERS = `${BASE_URL}/api/orders`;

  // ------------------- FETCH CATEGORIES & FOOD ITEMS -------------------
  const fetchCategoriesAndItems = async () => {
    try {
      const [catRes, foodRes] = await Promise.all([
        axios.get(API_CATEGORY),
        axios.get(API_FOOD),
      ]);

      const categoriesData = Array.isArray(catRes.data?.data)
        ? catRes.data.data
        : Array.isArray(catRes.data)
        ? catRes.data
        : [];

      const foodData = Array.isArray(foodRes.data?.data)
        ? foodRes.data.data
        : Array.isArray(foodRes.data)
        ? foodRes.data
        : [];

      // Map food images
      const mappedFood = foodData.map((f) => ({
        ...f,
        imageUrl:
          f.imageUrl && !f.imageUrl.startsWith("http")
            ? `${BASE_URL}${f.imageUrl.replace(/\\/g, "/")}`
            : f.imageUrl || "/images/default.jpg",
      }));
      setFoodItems(mappedFood);

      // Map categories with items using CategoryId
      const categoriesMapped = categoriesData.map((cat) => ({
        ...cat,
        items: mappedFood.filter((f) => f.categoryId === cat.id),
        image:
          cat.image && !cat.image.startsWith("http")
            ? `${BASE_URL}${cat.image.replace(/\\/g, "/")}`
            : cat.image || "/images/default.jpg",
      }));

      setCategories(categoriesMapped);

      if (!selectedCategory && categoriesMapped.length > 0) {
        setSelectedCategory(categoriesMapped[0].name);
      }
    } catch (err) {
      console.error("❌ Failed to fetch categories/items:", err);
      setFoodItems([]);
      setCategories([]);
    }
  };

  // ------------------- LIVE UPDATE -------------------
  useEffect(() => {
    fetchCategoriesAndItems();

    const onStorage = (e) => {
      if (e.key === "category_update" || e.key === "food_update") {
        fetchCategoriesAndItems();
      }
    };

    const onCustomEvent = () => fetchCategoriesAndItems();

    window.addEventListener("storage", onStorage);
    window.addEventListener("food_update_event", onCustomEvent);
    window.addEventListener("category_update_event", onCustomEvent);

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("food_update_event", onCustomEvent);
      window.removeEventListener("category_update_event", onCustomEvent);
    };
  }, []);

  // ------------------- CART STORAGE -------------------
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("pos_cart"));
    if (saved) setCart(saved);
  }, []);

  useEffect(() => {
    localStorage.setItem("pos_cart", JSON.stringify(cart));
  }, [cart]);

  // ------------------- ADD TO CART -------------------
const addToCart = (item) => {
  const backendItem = foodItems.find((f) => f.id === item.id);
  if (!backendItem) return alert("This product does not exist in backend!");

  const existing = cart.find((i) => i.id === backendItem.id);

  if (existing) {
    setCart(
      cart.map((i) =>
        i.id === backendItem.id ? { ...i, qty: i.qty + 1 } : i
      )
    );
  } else {
    setCart([
      ...cart,
      {
        id: backendItem.id,
        name: backendItem.name,
        price: backendItem.price,
        qty: 1,
        imageUrl: backendItem.imageUrl, // <-- Add image URL here
      },
    ]);
  }

  setShowCart(true);
};


  const updateQty = (id, qty) => {
    if (qty <= 0) {
      setCart(cart.filter((i) => i.id !== id));
    } else {
      setCart(cart.map((i) => (i.id === id ? { ...i, qty } : i)));
    }
  };

  const clearCart = () => setCart([]);

  // ------------------- TOTALS -------------------
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const tax = subtotal * 0.05;
  const total = subtotal + tax - discount;

  // ------------------- SUBMIT ORDER -------------------
  const handleSubmitOrder = async () => {
    if (cart.length === 0) return alert("Cart is empty!");

    const orderItems = cart.map((i) => ({
      productId: i.id,
      quantity: i.qty,
      price: i.price,
    }));

    const orderData = {
      customerName,
      orderType,
      subtotal,
      tax,
      discount,
      total,
      orderItems,
    };

    try {
      await axios.post(API_ORDERS, orderData);
      alert("✅ Order submitted successfully!");
      clearCart();
      fetchCategoriesAndItems();
    } catch (err) {
      const responseData = err.response?.data;

      // --------------- Handle invalid product IDs -----------------
      if (
        responseData?.message &&
        responseData.message.includes("Invalid ProductIds")
      ) {
        const invalidIds = responseData.message
          .replace("Invalid ProductIds: ", "")
          .split(", ")
          .map(Number);

        const newCart = cart.filter((item) => !invalidIds.includes(item.id));
        setCart(newCart);

        alert(
          `❌ Some products were removed because they no longer exist: ${invalidIds.join(
            ", "
          )}`
        );
        return;
      }

      console.error("❌ Order error:", responseData || err);
      alert("Order failed. Check console.");
    }
  };

  // ------------------- FILTERED PRODUCTS -------------------
  const filteredProducts =
    categories
      .find((c) => c.name === selectedCategory)
      ?.items.filter((item) =>
        item.name?.toLowerCase().includes(search.toLowerCase())
      ) || [];

  // ------------------- RENDER -------------------
  return (
    <div className="pos-container">
      {/* Sidebar */}
      <div className="pos-sidebar">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className={`category-card ${
              selectedCategory === cat.name ? "active" : ""
            }`}
            onClick={() => setSelectedCategory(cat.name)}
          >
            <img src={cat.image} alt={cat.name} className="category-image" />
            <div className="category-name">{cat.name}</div>
          </div>
        ))}
      </div>

      {/* Main */}
      <div className="pos-main">
        <div className="pos-header">
          <div className="header-left">
            <h2>Order Type:</h2>
            <select
              value={orderType}
              onChange={(e) => setOrderType(e.target.value)}
            >
              <option>Dining</option>
              <option>Takeaway</option>
            </select>

            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Customer Name"
            />
          </div>

          <div className="header-right">
            <input
              type="text"
              placeholder="Search product..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-bar"
            />
          </div>
        </div>

        <div className="pos-grid">
          {filteredProducts.length === 0 ? (
            <p className="empty">No products found</p>
          ) : (
            filteredProducts.map((item) => (
              <div
                className="pos-item"
                key={item.id}
                onClick={() => addToCart(item)}
              >
                <img src={item.imageUrl} alt={item.name} />
                <h4>{item.name}</h4>
                <p>${item.price?.toFixed(2)}</p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Cart */}
      <div className={`pos-cart ${showCart ? "visible" : "hidden"}`}>
        <div className="cart-header">
          <h3>Cart</h3>
          <button onClick={() => setShowCart(false)} className="close-btn">
            ✖
          </button>
        </div>

        {cart.length === 0 ? (
          <p className="empty">Your cart is empty</p>
        ) : (
          <>
{cart.map((item) => (
  <div className="pos-cart-item" key={item.id}>
    <img src={item.imageUrl} alt={item.name} className="cart-item-image" />
    <span className="item-name">{item.name}</span>

    <div className="qty-controls">
      <button onClick={() => updateQty(item.id, item.qty - 1)}>-</button>
      <span>{item.qty}</span>
      <button onClick={() => updateQty(item.id, item.qty + 1)}>+</button>
    </div>

    <span className="item-price">
      ${(item.price * item.qty).toFixed(2)}
    </span>
  </div>
))}


            <hr />

            <div className="summary">
              <div className="summary-row">
                <span>Subtotal:</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>

              <div className="summary-row">
                <span>Tax (5%):</span>
                <span>${tax.toFixed(2)}</span>
              </div>

              <div className="summary-row">
                <span>Discount:</span>
                <input
                  type="number"
                  value={discount}
                  onChange={(e) => setDiscount(Number(e.target.value))}
                  className="discount-input"
                />
              </div>

              <div className="summary-row total">
                <span>Total:</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <div className="cart-buttons">
              <button className="clear" onClick={clearCart}>
                Clear All
              </button>
              <button className="checkout" onClick={handleSubmitOrder}>
                Submit
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default POS;
