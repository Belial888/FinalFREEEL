import sqlite3 from "sqlite3";
import bcryptjs from "bcryptjs";
import { fileURLToPath } from "url";
import { dirname } from "path";
import path from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = path.join(__dirname, "../pwdconnect.db");

export const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("❌ Database connection error:", err);
  } else {
    console.log("✅ Connected to SQLite database");
  }
});

// Promisify database operations
export const dbRun = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
};

export const dbGet = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

export const dbAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows || []);
    });
  });
};

// =====================================================
// TRANSACTION HELPERS FOR COMPLEX OPERATIONS
// =====================================================

// Execute multiple operations in a single transaction
export const dbTransaction = (operations) => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run("BEGIN TRANSACTION", (err) => {
        if (err) {
          reject(err);
          return;
        }
        
        const executeOps = (index) => {
          if (index >= operations.length) {
            db.run("COMMIT", (commitErr) => {
              if (commitErr) {
                db.run("ROLLBACK", () => reject(commitErr));
              } else {
                resolve({ success: true, operations: index });
              }
            });
            return;
          }
          
          const op = operations[index];
          db.run(op.sql, op.params, (err) => {
            if (err) {
              db.run("ROLLBACK", () => reject(err));
              return;
            }
            executeOps(index + 1);
          });
        };
        
        executeOps(0);
      });
    });
  });
};

// Get booking with all related services (JOIN example)
export const getBookingWithServices = (bookingId) => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT 
        b.*,
        u.fullName as userFullName,
        u.email as userEmail,
        u.disabilityType
      FROM bookings b
      INNER JOIN users u ON b.userId = u.id
      WHERE b.id = ?
    `;
    db.get(sql, [bookingId], (err, booking) => {
      if (err) reject(err);
      else if (!booking) resolve(null);
      else {
        // Get associated services
        db.all(
          `SELECT * FROM booking_services WHERE bookingId = ?`,
          [bookingId],
          (err, services) => {
            if (err) reject(err);
            else {
              booking.services = services;
              resolve(booking);
            }
          }
        );
      }
    });
  });
};

// Get payment with booking details (LEFT JOIN example)
export const getPaymentWithBooking = (paymentId) => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT 
        p.*,
        b.bookingDate,
        b.bookingTime,
        b.status as bookingStatus,
        b.totalAmount,
        u.fullName as userFullName
      FROM payments p
      LEFT JOIN bookings b ON p.bookingId = b.id
      LEFT JOIN users u ON p.userId = u.id
      WHERE p.id = ?
    `;
    db.get(sql, [paymentId], (err, payment) => {
      if (err) reject(err);
      else resolve(payment);
    });
  });
};

// Get all bookings for a user with services (complex JOIN)
export const getUserBookingsWithServices = (userId) => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT 
        b.*,
        u.fullName as userFullName
      FROM bookings b
      INNER JOIN users u ON b.userId = u.id
      WHERE b.userId = ?
      ORDER BY b.createdAt DESC
    `;
    db.all(sql, [userId], async (err, bookings) => {
      if (err) reject(err);
      else if (!bookings || bookings.length === 0) resolve([]);
      else {
        // Attach services to each booking
        const bookingsWithServices = await Promise.all(
          bookings.map(async (booking) => {
            return new Promise((res, rej) => {
              db.all(
                `SELECT * FROM booking_services WHERE bookingId = ?`,
                [booking.id],
                (err, services) => {
                  if (err) rej(err);
                  else {
                    booking.services = services;
                    res(booking);
                  }
                }
              );
            });
          })
        );
        resolve(bookingsWithServices);
      }
    });
  });
};

// Update booking and payment status atomically
export const updateBookingPaymentStatus = (bookingId, newBookingStatus, paymentId, newPaymentStatus) => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run("BEGIN TRANSACTION", (err) => {
        if (err) {
          reject(err);
          return;
        }
        
        // Update booking status
        db.run(
          `UPDATE bookings SET status = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`,
          [newBookingStatus, bookingId],
          (err) => {
            if (err) {
              db.run("ROLLBACK", () => reject(err));
              return;
            }
            
            // Update payment status if payment exists
            if (paymentId) {
              db.run(
                `UPDATE payments SET paymentStatus = ? WHERE id = ?`,
                [newPaymentStatus, paymentId],
                (err) => {
                  if (err) {
                    db.run("ROLLBACK", () => reject(err));
                    return;
                  }
                  db.run("COMMIT", (commitErr) => {
                    if (commitErr) reject(commitErr);
                    else resolve({ success: true });
                  });
                }
              );
            } else {
              db.run("COMMIT", (commitErr) => {
                if (commitErr) reject(commitErr);
                else resolve({ success: true });
              });
            }
          }
        );
      });
    });
  });
};

// Delete booking and cascade delete related records
export const deleteBookingCascade = (bookingId) => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run("BEGIN TRANSACTION", (err) => {
        if (err) {
          reject(err);
          return;
        }
        
        // Delete booking services first
        db.run(
          `DELETE FROM booking_services WHERE bookingId = ?`,
          [bookingId],
          (err) => {
            if (err) {
              db.run("ROLLBACK", () => reject(err));
              return;
            }
            
            // Delete payments
            db.run(
              `DELETE FROM payments WHERE bookingId = ?`,
              [bookingId],
              (err) => {
                if (err) {
                  db.run("ROLLBACK", () => reject(err));
                  return;
                }
                
                // Delete booking
                db.run(
                  `DELETE FROM bookings WHERE id = ?`,
                  [bookingId],
                  (err) => {
                    if (err) {
                      db.run("ROLLBACK", () => reject(err));
                      return;
                    }
                    db.run("COMMIT", (commitErr) => {
                      if (commitErr) reject(commitErr);
                      else resolve({ success: true, deleted: bookingId });
                    });
                  }
                );
              }
            );
          }
        );
      });
    });
  });
};

export const initializeDatabase = () => {
  db.serialize(() => {
    // Create users table
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        fullName TEXT NOT NULL,
        disabilityType TEXT NOT NULL,
        contactInfo TEXT NOT NULL,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'user',
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create requests table
    db.run(`
      CREATE TABLE IF NOT EXISTS requests (
        id TEXT PRIMARY KEY,
        userId TEXT NOT NULL,
        fullName TEXT NOT NULL,
        subject TEXT NOT NULL,
        message TEXT NOT NULL,
        status TEXT DEFAULT 'Pending',
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id)
      )
    `);

    // Create services table
    db.run(`
      CREATE TABLE IF NOT EXISTS services (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        category TEXT NOT NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // =====================================================
    // COMPLEX TRANSACTIONS TABLES
    // =====================================================
    
    // Bookings table - stores service booking requests
    db.run(`
      CREATE TABLE IF NOT EXISTS bookings (
        id TEXT PRIMARY KEY,
        userId TEXT NOT NULL,
        fullName TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL,
        bookingDate TEXT NOT NULL,
        bookingTime TEXT NOT NULL,
        status TEXT DEFAULT 'Pending',
        totalAmount REAL DEFAULT 0,
        notes TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id)
      )
    `);

    // Payments table - stores payment records linked to bookings
    db.run(`
      CREATE TABLE IF NOT EXISTS payments (
        id TEXT PRIMARY KEY,
        bookingId TEXT NOT NULL,
        userId TEXT NOT NULL,
        amount REAL NOT NULL,
        paymentMethod TEXT NOT NULL,
        paymentStatus TEXT DEFAULT 'Pending',
        transactionRef TEXT,
        paymentDate DATETIME DEFAULT CURRENT_TIMESTAMP,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (bookingId) REFERENCES bookings(id) ON DELETE CASCADE,
        FOREIGN KEY (userId) REFERENCES users(id)
      )
    `);

    // Booking Services junction table - many-to-many relationship
    db.run(`
      CREATE TABLE IF NOT EXISTS booking_services (
        id TEXT PRIMARY KEY,
        bookingId TEXT NOT NULL,
        serviceId TEXT NOT NULL,
        serviceName TEXT NOT NULL,
        price REAL NOT NULL,
        quantity INTEGER DEFAULT 1,
        subtotal REAL NOT NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (bookingId) REFERENCES bookings(id) ON DELETE CASCADE,
        FOREIGN KEY (serviceId) REFERENCES services(id)
      )
    `);

    // Create indexes for better query performance
    db.run(`CREATE INDEX IF NOT EXISTS idx_bookings_userId ON bookings(userId)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_payments_bookingId ON payments(bookingId)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_payments_userId ON payments(userId)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_booking_services_bookingId ON booking_services(bookingId)`);

    // Seed default services when none exist
    db.get("SELECT COUNT(*) AS count FROM services", [], (err, row) => {
      if (!err && row?.count === 0) {
        const defaultServices = [
          {
            id: "service-1",
            title: "Mobility Assistance",
            description: "Personalized support for mobility devices, transportation, and community access.",
            category: "Accessibility",
          },
          {
            id: "service-2",
            title: "Medical Support Guidance",
            description: "Help with medical referrals, documentation support, and referral coordination.",
            category: "Health",
          },
          {
            id: "service-3",
            title: "Inclusive Education Resources",
            description: "Resources and counseling for inclusive learning programs, scholarships, and adaptive tools.",
            category: "Education",
          },
        ];

        defaultServices.forEach((service) => {
          db.run(
            `INSERT INTO services (id, title, description, category) VALUES (?, ?, ?, ?)`,
            [service.id, service.title, service.description, service.category]
          );
        });
      }
    });

    // Create default admin if doesn't exist
    const adminId = "admin-1";
    db.get("SELECT id FROM users WHERE id = ?", [adminId], (err, row) => {
      if (!row) {
        const hashedPassword = bcryptjs.hashSync("admin12345", 10);
        db.run(
          `
          INSERT INTO users (id, fullName, disabilityType, contactInfo, username, password, role)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `,
          [
            adminId,
            "System Admin",
            "N/A",
            "admin@pwdconnectph.com",
            "admin",
            hashedPassword,
            "admin",
          ],
          (err) => {
            if (err) {
              console.log("⚠️  Admin user already exists or creation error:", err.message);
            } else {
              console.log("✅ Default admin user created");
            }
          }
        );
      }
    });
  });
};
