import APIService from "./APIService";

const ServiceService = {
  getServices: async () => {
    try {
      const response = await APIService.request("/services");
      return response.success ? { success: true, services: response.services } : response;
    } catch (error) {
      return { success: false, error: error.message || "Failed to fetch services." };
    }
  },

  createService: async (title, description, category) => {
    if (!title?.trim() || !description?.trim() || !category?.trim()) {
      return { success: false, error: "Please fill in all fields." };
    }
    try {
      const response = await APIService.request("/services", {
        method: "POST",
        body: JSON.stringify({ title, description, category }),
      });
      return response;
    } catch (error) {
      return { success: false, error: error.message || "Failed to create service." };
    }
  },

  updateService: async (id, title, description, category) => {
    if (!title?.trim() || !description?.trim() || !category?.trim()) {
      return { success: false, error: "Please fill in all fields." };
    }
    try {
      const response = await APIService.request(`/services/${id}`, {
        method: "PUT",
        body: JSON.stringify({ title, description, category }),
      });
      return response;
    } catch (error) {
      return { success: false, error: error.message || "Failed to update service." };
    }
  },

  deleteService: async (id) => {
    try {
      const response = await APIService.request(`/services/${id}`, {
        method: "DELETE",
      });
      return response;
    } catch (error) {
      return { success: false, error: error.message || "Failed to delete service." };
    }
  },
};

export default ServiceService;
