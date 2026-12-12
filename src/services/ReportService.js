import api from "../api/api";

const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== "" && v != null)
  );

export const ReportService = () => ({
  // type: platform-sales | payment | top-products | category-sales |
  //       daily-sales | royal-handover | customers | inventory
  fetch: async (type, params) => {
    const response = await api.get(`/reports/${type}`, {
      params: cleanParams(params),
    });
    return response.data; // { success, data: { summary, rows, secondaryTitle?, secondaryRows? } }
  },

  exportExcel: async (type, params) => {
    const response = await api.get(`/reports/export`, {
      params: cleanParams({ ...params, type }),
      responseType: "blob",
    });
    return response.data;
  },
});

export const downloadBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};
