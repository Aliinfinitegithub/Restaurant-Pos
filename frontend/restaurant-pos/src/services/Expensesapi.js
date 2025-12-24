import axios from "axios";

const API_BASE_URL = "http://aliraza092-001-site1.ltempurl.com/api";

// ===== Get All Expenses =====
export const getExpenses = async () => {
  try {
    const { data } = await axios.get(API_BASE_URL);
    return data;
  } catch (error) {
    console.error("Error fetching expenses:", error);
    throw error;
  }
};

// ===== Create Expense =====
export const createExpense = async (expense) => {
  try {
    const { data } = await axios.post(API_BASE_URL, expense);
    return data;
  } catch (error) {
    console.error("Error creating expense:", error.response?.data || error);
    throw error;
  }
};

// ===== Update Expense =====
export const updateExpense = async (id, expense) => {
  try {
    const { data } = await axios.put(`${API_BASE_URL}/${id}`, expense);
    return data;
  } catch (error) {
    console.error("Error updating expense:", error);
    throw error;
  }
};

// ===== Delete Expense =====
export const deleteExpense = async (id) => {
  try {
    const { data } = await axios.delete(`${API_BASE_URL}/${id}`);
    return data;
  } catch (error) {
    console.error("Error deleting expense:", error);
    throw error;
  }
};
