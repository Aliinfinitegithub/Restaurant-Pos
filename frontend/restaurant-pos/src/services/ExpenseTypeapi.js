// src/services/ExpenseTypeApi.js
import axios from "axios";

const API_BASE_URL = "https://localhost:7088/api/ExpenseTypes";

export const getExpenseTypes = async () => {
  const response = await axios.get(API_BASE_URL);
  console.log(response);
  return response.data;
};

export const createExpenseType = async (expenseType) => {
  const response = await axios.post(API_BASE_URL, expenseType);
  return response.data;
};

export const updateExpenseType = async (id, expenseType) => {
  const response = await axios.put(`${API_BASE_URL}/${id}`, expenseType);
  return response.data;
};

export const deleteExpenseType = async (id) => {
  const response = await axios.delete(`${API_BASE_URL}/${id}`);
  return response.data;
};
