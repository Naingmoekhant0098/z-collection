import axios from "axios";
import { useBaseService } from "./BaseService";
import api from "../api/api";
import Cookie from "js-cookie";

export const ProductService = () => {
  let base = useBaseService("products");
  const apiHost = import.meta.env.VITE_APP_MODE === "development" ? import.meta.env.VITE_APP_URL : import.meta.env.VITE_APP_URL_PRODUCTION;

  return {
    ...base,
    fetchWholesale: async (params) => {
      const response = await api.get("/products/wholesale", { params });
      return response.data;
    },
    generateExcelProduct: async (params) => {
      const token = Cookie.get("token");
      try {
        const response = await axios.get(`${apiHost}/products/export/generateExcel`, {
          params: params,
          responseType: "blob", // CRITICAL: Tells axios to handle binary data
          headers: {
            Authorization: `Bearer ${token}`, // If protected
          },
        });
        return response.data;
      } catch (err) {
        throw err;
      }
    },
  };
};
