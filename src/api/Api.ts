import axios from "axios";
export const NODE_URL = import.meta.env.VITE_NODE_ENDPOINT_URL;

axios.defaults.withCredentials = true;

export const api = axios.create({
  baseURL: NODE_URL,
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
});

export const nodeApi = {
  Login: "/api/auth/login",
  OrderStatuses: "/api/order_statuses",
  Orders: "/api/orders",
  Users: "/api/users/users",
  DeliveryMan: "/api/users/delivery_man",
  PushNotification: "/api/push_notification",
};
