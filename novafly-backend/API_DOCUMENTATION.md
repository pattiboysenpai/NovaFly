# 📚 Novafly API Documentation

Complete API reference for all endpoints.

## Base URL
```
http://localhost:5000/api
```

## Authentication
Most endpoints require JWT token in Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

---

## 🔐 Authentication Endpoints

### 1. Register User
```http
POST /api/auth/register
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "+1234567890",
  "passport_number": "AB123456"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user"
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### 2. Login
```http
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### 3. Get Profile
```http
GET /api/auth/profile
Authorization: Bearer <token>
```

### 4. Update Profile
```http
PUT /api/auth/profile
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "John Updated",
  "phone": "+9876543210"
}
```

### 5. Change Password
```http
PUT /api/auth/change-password
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "currentPassword": "password123",
  "newPassword": "newpassword456"
}
```

---

## ✈️ Flight Endpoints

### 1. Create Flight (Admin Only)
```http
POST /api/flights
Authorization: Bearer <admin-token>
```

**Request Body:**
```json
{
  "flight_number": "NV999",
  "airline": "Novafly Airlines",
  "origin": "New York",
  "destination": "London",
  "departure_time": "2025-03-15T08:00:00",
  "arrival_time": "2025-03-15T20:00:00",
  "duration": 480,
  "total_seats": 200,
  "economy_price": 450.00,
  "business_price": 1200.00,
  "first_class_price": 2500.00
}
```

### 2. Get All Flights
```http
GET /api/flights?page=1&limit=10
```

**Query Parameters:**
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)
- `origin` - Filter by origin
- `destination` - Filter by destination
- `date` - Filter by date (YYYY-MM-DD)
- `airline` - Filter by airline
- `status` - Filter by status
- `min_price` - Minimum price
- `max_price` - Maximum price
- `max_duration` - Maximum duration (minutes)
- `sort_by` - Sort by (price_asc, price_desc, duration_asc, duration_desc)

### 3. Search Flights
```http
GET /api/flights/search?origin=New York&destination=London&date=2025-02-15
```

**Required Parameters:**
- `origin` - Departure city
- `destination` - Arrival city

**Optional Parameters:**
- `date` - Departure date
- `sort_by` - Sorting option
- `page`, `limit`

### 4. Get Flight by ID
```http
GET /api/flights/:id
```

### 5. Update Flight (Admin Only)
```http
PUT /api/flights/:id
Authorization: Bearer <admin-token>
```

### 6. Delete Flight (Admin Only)
```http
DELETE /api/flights/:id
Authorization: Bearer <admin-token>
```

---

## 👤 Passenger Endpoints

### 1. Save Passenger
```http
POST /api/passengers
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "Jane Doe",
  "passport_number": "CD789012",
  "date_of_birth": "1990-05-15",
  "nationality": "American"
}
```

### 2. Get My Passengers
```http
GET /api/passengers?page=1&limit=10
Authorization: Bearer <token>
```

### 3. Get Passenger by ID
```http
GET /api/passengers/:id
Authorization: Bearer <token>
```

### 4. Update Passenger
```http
PUT /api/passengers/:id
Authorization: Bearer <token>
```

### 5. Delete Passenger
```http
DELETE /api/passengers/:id
Authorization: Bearer <token>
```

---

## 🎫 Booking Endpoints

### 1. Create Booking
```http
POST /api/bookings
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "flight_id": 1,
  "passenger_ids": [1, 2],
  "class": "economy"
}
```

**Class Options:**
- `economy`
- `business`
- `first-class`

**Response (201):**
```json
{
  "success": true,
  "message": "Booking created successfully",
  "data": {
    "booking": {
      "id": 1,
      "booking_reference": "NV1704567890123",
      "passenger_count": 2,
      "total_amount": 900.00,
      "status": "pending",
      "seat_numbers": ["1A", "1B"]
    }
  }
}
```

### 2. Get My Bookings
```http
GET /api/bookings?page=1&limit=10&status=confirmed
Authorization: Bearer <token>
```

**Query Parameters:**
- `status` - Filter by status (pending, confirmed, cancelled)
- `payment_status` - Filter by payment (pending, completed)

### 3. Get Booking by ID
```http
GET /api/bookings/:id
Authorization: Bearer <token>
```

### 4. Cancel Booking
```http
PUT /api/bookings/:id/cancel
Authorization: Bearer <token>
```

### 5. Get Booking by Reference
```http
GET /api/bookings/reference/:reference
Authorization: Bearer <token>
```

---

## 💳 Payment Endpoints

### 1. Create Payment
```http
POST /api/payments
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "booking_id": 1,
  "payment_method": "credit_card"
}
```

**Payment Methods:**
- `credit_card`
- `debit_card`
- `paypal`
- `bank_transfer`
- `cash`

**Response (201):**
```json
{
  "success": true,
  "message": "Payment processed successfully",
  "data": {
    "payment": {
      "id": 1,
      "transaction_id": "TXN1704567890123456",
      "amount": 900.00,
      "status": "completed"
    }
  }
}
```

### 2. Get Payment by Booking
```http
GET /api/payments/booking/:bookingId
Authorization: Bearer <token>
```

---

## 🔔 Notification Endpoints

### 1. Get My Notifications
```http
GET /api/notifications?page=1&limit=20
Authorization: Bearer <token>
```

**Query Parameters:**
- `is_read` - Filter by read status (true/false)
- `type` - Filter by type

**Response:**
```json
{
  "success": true,
  "data": {
    "notifications": [...],
    "unreadCount": 5,
    "pagination": {...}
  }
}
```

### 2. Mark as Read
```http
PUT /api/notifications/:id/read
Authorization: Bearer <token>
```

### 3. Mark All as Read
```http
PUT /api/notifications/read-all
Authorization: Bearer <token>
```

### 4. Delete Notification
```http
DELETE /api/notifications/:id
Authorization: Bearer <token>
```

---

## 👑 Admin Endpoints

**All admin endpoints require admin role.**

### 1. Get Dashboard Statistics
```http
GET /api/admin/dashboard
Authorization: Bearer <admin-token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "stats": {
      "totalUsers": 100,
      "totalBookings": 250,
      "totalRevenue": 125000.00,
      "totalFlights": 10,
      "pendingBookings": 15,
      "confirmedBookings": 220,
      "cancelledBookings": 15,
      "todayRevenue": 5000.00
    },
    "recentBookings": [...]
  }
}
```

### 2. Get All Users
```http
GET /api/admin/users?page=1&limit=10&role=user
Authorization: Bearer <admin-token>
```

**Query Parameters:**
- `role` - Filter by role (user, admin, staff)
- `is_blocked` - Filter by block status (true/false)

### 3. Block User
```http
PUT /api/admin/users/:id/block
Authorization: Bearer <admin-token>
```

### 4. Unblock User
```http
PUT /api/admin/users/:id/unblock
Authorization: Bearer <admin-token>
```

### 5. Get All Bookings
```http
GET /api/admin/bookings?page=1&limit=10&status=confirmed
Authorization: Bearer <admin-token>
```

**Query Parameters:**
- `status` - Filter by booking status
- `payment_status` - Filter by payment status
- `user_id` - Filter by user

### 6. Get Revenue Report
```http
GET /api/admin/revenue?start_date=2025-01-01&end_date=2025-12-31&group_by=month
Authorization: Bearer <admin-token>
```

**Query Parameters:**
- `start_date` - Start date (YYYY-MM-DD)
- `end_date` - End date (YYYY-MM-DD)
- `group_by` - Grouping (day, month, year)

**Response:**
```json
{
  "success": true,
  "data": {
    "report": [
      {
        "period": "2025-01",
        "transaction_count": 50,
        "total_revenue": 25000.00,
        "avg_transaction": 500.00
      }
    ],
    "summary": {
      "totalRevenue": 125000.00
    }
  }
}
```

### 7. Get Flight Statistics
```http
GET /api/admin/flight-stats
Authorization: Bearer <admin-token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "upcomingFlights": [...],
    "popularRoutes": [
      {
        "origin": "New York",
        "destination": "London",
        "booking_count": 45,
        "total_passengers": 67
      }
    ],
    "averageOccupancyRate": "75.50"
  }
}
```

---

## ❌ Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Validation error or missing required fields"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "No token provided or invalid token"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "Access denied. Insufficient permissions"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Resource not found"
}
```

### 409 Conflict
```json
{
  "success": false,
  "message": "Resource already exists"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Internal server error",
  "error": {
    // Error details (development only)
  }
}
```

---

## 📝 Notes

1. **Authentication:** Most endpoints require a valid JWT token
2. **Pagination:** Default page=1, limit=10 for list endpoints
3. **Dates:** Use ISO 8601 format (YYYY-MM-DDTHH:mm:ss)
4. **Amounts:** Decimal values with 2 decimal places
5. **Tokens:** Expire after 7 days (configurable)

---

## 🔗 Quick Links

- Health Check: `GET /health`
- API Root: `GET /`
- Documentation: This file

---

**Version:** 1.0.0
**Author:** BITF23M546
**Last Updated:** December 2024
