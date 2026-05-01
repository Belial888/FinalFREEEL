import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import ServiceService from "../services/ServiceService";

function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const result = await ServiceService.getServices();
        if (result.success) {
          setServices(result.services);
        }
      } catch (error) {
        console.error("Unable to load services:", error);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const categories = ["all", ...new Set(services.map((service) => service.category))];

  const filteredServices = services.filter((service) => {
    const matchesSearch =
      service.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filter === "all" || service.category === filter;
    return matchesSearch && matchesCategory;
  });

  return (
    <>
      <Navbar />

      <div className="page-container">
        <h1>Browse Services</h1>
        <p className="page-subtitle">
          Explore available support services designed for PWDConnect PH users.
        </p>

        <div className="service-actions">
          <input
            type="search"
            placeholder="Search services..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category === "all" ? "All Categories" : category}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p className="loading-spinner">Loading services...</p>
        ) : (
          <div className="service-grid">
            {filteredServices.length === 0 ? (
              <div className="empty-state">
                <p>No services match your search.</p>
              </div>
            ) : (
              filteredServices.map((service) => (
                <div className="service-card" key={service.id}>
                  <div className="service-card-header">
                    <span className="service-category">{service.category}</span>
                    <h3>{service.title}</h3>
                  </div>
                  <p>{service.description}</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </>
  );
}

export default Services;
