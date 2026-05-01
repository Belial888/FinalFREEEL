import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Toast from "../components/Toast";
import ConfirmDialog from "../components/ConfirmDialog";
import ServiceService from "../services/ServiceService";

function AdminServices() {
  const [services, setServices] = useState([]);
  const [formData, setFormData] = useState({ title: "", description: "", category: "" });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, id: null });

  const loadServices = async () => {
    try {
      const result = await ServiceService.getServices();
      if (result.success) {
        setServices(result.services);
      }
    } catch (error) {
      console.error("Failed to load services:", error);
    }
  };

  useEffect(() => {
    (async () => {
      await loadServices();
    })();
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const resetForm = () => {
    setFormData({ title: "", description: "", category: "" });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = editingId
        ? await ServiceService.updateService(editingId, formData.title, formData.description, formData.category)
        : await ServiceService.createService(formData.title, formData.description, formData.category);

      if (result.success) {
        setToast({ message: result.message, type: "success" });
        resetForm();
        await loadServices();
      } else {
        setToast({ message: result.error, type: "error" });
      }
    } catch (error) {
      setToast({ message: error.message, type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (service) => {
    setEditingId(service.id);
    setFormData({ title: service.title, description: service.description, category: service.category });
  };

  const handleDelete = async () => {
    if (!deleteConfirm.id) return;
    setLoading(true);
    try {
      const result = await ServiceService.deleteService(deleteConfirm.id);
      if (result.success) {
        setToast({ message: result.message, type: "success" });
        await loadServices();
      } else {
        setToast({ message: result.error, type: "error" });
      }
    } catch (error) {
      setToast({ message: error.message, type: "error" });
    } finally {
      setLoading(false);
      setDeleteConfirm({ isOpen: false, id: null });
      resetForm();
    }
  };

  return (
    <>
      <Navbar />

      <div className="page-container">
        <h1>Service Management</h1>
        <p className="page-subtitle">
          Admins can add, change, or remove services offered to users.
        </p>

        <div className="dashboard-grid">
          <div className="dashboard-section">
            <h2>{editingId ? "Edit Service" : "Add Service"}</h2>
            <form className="service-form" onSubmit={handleSubmit}>
              <label>
                Title
                <input name="title" value={formData.title} onChange={handleChange} disabled={loading} />
              </label>
              <label>
                Category
                <input name="category" value={formData.category} onChange={handleChange} disabled={loading} />
              </label>
              <label>
                Description
                <textarea name="description" rows="5" value={formData.description} onChange={handleChange} disabled={loading} />
              </label>
              <div className="btn-group">
                <button type="submit" className="primary-btn" disabled={loading}>
                  {loading ? "Saving..." : editingId ? "Update Service" : "Create Service"}
                </button>
                {editingId && (
                  <button type="button" className="secondary-btn" onClick={resetForm} disabled={loading}>
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="dashboard-section">
            <h2>Services Catalog</h2>
            <div className="admin-service-table">
              {services.length === 0 ? (
                <p className="empty-text">No services available yet.</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Description</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {services.map((service) => (
                      <tr key={service.id}>
                        <td>{service.title}</td>
                        <td>{service.category}</td>
                        <td>{service.description}</td>
                        <td>
                          <button className="secondary-btn" onClick={() => handleEdit(service)}>
                            Edit
                          </button>
                          <button
                            className="danger-btn"
                            onClick={() => setDeleteConfirm({ isOpen: true, id: service.id })}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        title="Delete Service"
        message="Are you sure you want to delete this service? This cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setDeleteConfirm({ isOpen: false, id: null })}
        isDangerous={true}
      />

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </>
  );
}

export default AdminServices;
