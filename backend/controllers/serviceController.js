import { dbGet, dbAll, dbRun } from "../config/db.js";

export const getServices = async (req, res) => {
  try {
    const services = await dbAll(
      "SELECT * FROM services ORDER BY createdAt DESC"
    );
    res.json({ success: true, services });
  } catch (error) {
    console.error("Get services error:", error);
    res.status(500).json({ success: false, error: "Failed to fetch services." });
  }
};

export const createService = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ success: false, error: "Unauthorized" });
    }

    const { title, description, category } = req.body;
    if (!title || !description || !category) {
      return res.status(400).json({ success: false, error: "Please fill in all fields." });
    }

    const serviceId = Date.now().toString();
    await dbRun(
      `INSERT INTO services (id, title, description, category) VALUES (?, ?, ?, ?)`,
      [serviceId, title.trim(), description.trim(), category.trim()]
    );

    res.status(201).json({ success: true, message: "Service created successfully!", serviceId });
  } catch (error) {
    console.error("Create service error:", error);
    res.status(500).json({ success: false, error: "Failed to create service." });
  }
};

export const updateService = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ success: false, error: "Unauthorized" });
    }

    const { id } = req.params;
    const { title, description, category } = req.body;
    if (!title || !description || !category) {
      return res.status(400).json({ success: false, error: "Please fill in all fields." });
    }

    const existing = await dbGet("SELECT id FROM services WHERE id = ?", [id]);
    if (!existing) {
      return res.status(404).json({ success: false, error: "Service not found." });
    }

    await dbRun(
      `UPDATE services SET title = ?, description = ?, category = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`,
      [title.trim(), description.trim(), category.trim(), id]
    );

    res.json({ success: true, message: "Service updated successfully!" });
  } catch (error) {
    console.error("Update service error:", error);
    res.status(500).json({ success: false, error: "Failed to update service." });
  }
};

export const deleteService = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ success: false, error: "Unauthorized" });
    }

    const { id } = req.params;
    const existing = await dbGet("SELECT id FROM services WHERE id = ?", [id]);
    if (!existing) {
      return res.status(404).json({ success: false, error: "Service not found." });
    }

    await dbRun("DELETE FROM services WHERE id = ?", [id]);
    res.json({ success: true, message: "Service deleted successfully!" });
  } catch (error) {
    console.error("Delete service error:", error);
    res.status(500).json({ success: false, error: "Failed to delete service." });
  }
};
