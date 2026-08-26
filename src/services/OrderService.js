import axios from "axios";
import { useBaseService } from "./BaseService";
import Cookie from "js-cookie";
export const OrderService = () => {
  let base = useBaseService("orders");
  const apiHost =
    import.meta.env.VITE_APP_MODE === "development"
      ? import.meta.env.VITE_APP_URL
      : import.meta.env.VITE_APP_URL_PRODUCTION;

  return {
    ...base,
    generateExcelProduct: async (params) => {
      const token = Cookie.get("token");
      try {
        const response = await axios.get(
          `${apiHost}/orders/export/generateExcel`,
          {
            params: params,
            responseType: "blob", // CRITICAL: Tells axios to handle binary data
            headers: {
              Authorization: `Bearer ${token}`, // If protected
            },
          }
        );
        return response.data;
      } catch (err) {
        throw err;
      }
    },
    fetchDaily: async () => {
      const token = Cookie.get("token");
      try {
        const response = await axios.get(`${apiHost}/orders/stats`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        return response.data;
      } catch (err) {
        throw err;
      }
    },

    getProductReport: async (params) => {
      const token = Cookie.get("token");

      const response = await axios.get(
        `${apiHost}/orders/reports/product`, // Fixed singular path
        {
          params: params, // Pass filter query parameters here correctly
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      console.log(response);
      return response.data;
    },
    updateOrderStatus: async (orderId, params) => {
      const token = Cookie.get("token");
      try {
        const response = await axios.put(
          `${apiHost}/orders/status/${orderId}`,
          params,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        return response.data;
      } catch (err) {
        throw err;
      }
    },
  };
};
