# 📚 Tài Liệu Dự Án: Web Xem Phim - NOVACINE

---

## 📋 Mục Lục

1. [Tổng Quan Dự Án](#tổng-quan-dự-án)
2. [Kiến Trúc Hệ Thống](#kiến-trúc-hệ-thống)
3. [Công Nghệ Sử Dụng](#công-nghệ-sử-dụng)
4. [Cấu Trúc Thư Mục](#cấu-trúc-thư-mục)
5. [Backend - Node.js/Express](#backend---nodejs-express)
6. [Frontend - React/Vite](#frontend---react-vite)
7. [Database - MongoDB](#database---mongodb)
8. [Cách Chạy Dự Án](#cách-chạy-dự-án)
9. [APIs & Endpoints](#apis--endpoints)
10. [Tính Năng Hiện Tại](#tính-năng-hiện-tại)
11. [Hướng Phát Triển Tiếp](#hướng-phát-triển-tiếp)
12. [Tiêu Chuẩn Code](#tiêu-chuẩn-code)

---

## 🎬 Tổng Quan Dự Án

**NOVACINE** là một nền tảng streaming phim trực tuyến được xây dựng với **MERN Stack** (MongoDB, Express, React, Node.js).

### Mục Đích
- Cung cấp dịch vụ xem phim trực tuyến cho người dùng
- Quản lý danh mục phim, các suất chiếu
- Hỗ trợ đặt vé, bình luận, đánh giá phim
- Cấp độ quản trị cho người quản lý hệ thống

### Người Dùng Chính
- **Khách hàng**: Xem phim, tìm kiếm, đặt vé, bình luận
- **Quản trị viên**: Quản lý phim, suất chiếu, người dùng, hệ thống

---

## 🏗️ Kiến Trúc Hệ Thống

```
┌─────────────────────────────────────────────────────┐
│              Frontend (React + Vite)                │
│  (http://localhost:5173)                            │
└────────────────────┬────────────────────────────────┘
                     │ HTTP/Axios
                     ▼
┌─────────────────────────────────────────────────────┐
│         Backend (Node.js + Express)                 │
│  (http://localhost:5000)                            │
│                                                     │
│  ├─ Auth Routes                                     │
│  ├─ Movie Routes                                    │
│  ├─ Booking Routes                                  │
│  ├─ Comment Routes                                  │
│  ├─ Admin Routes                                    │
│  ├─ Socket.io (Real-time)                           │
│  └─ RabbitMQ (Message Queue)                        │
└────────────────────┬────────────────────────────────┘
                     │
        ┌────────────┼────────────┐
        ▼            ▼            ▼
    ┌────────┐  ┌─────────┐  ┌──────────┐
    │MongoDB │  │RabbitMQ │  │Socket.io │
    │:27017  │  │:5672    │  │(Real-time)
    └────────┘  └─────────┘  └──────────┘
```

### Mô Hình 3 Tầng
- **Presentation Layer**: React Frontend (UI/UX)
- **Application Layer**: Express Backend (Business Logic)
- **Data Layer**: MongoDB (Database), RabbitMQ (Message Queue)

---

## 🛠️ Công Nghệ Sử Dụng

### Backend
| Công Nghệ | Phiên Bản | Mục Đích |
|-----------|----------|---------|
| Express.js | 5.2.1 | Web Framework |
| Node.js | LTS | Runtime |
| MongoDB | 9.3.3 | Database |
| Mongoose | 9.3.3 | ODM (Object Document Mapper) |
| JWT | 9.0.3 | Authentication |
| Socket.io | 4.x | Real-time Communication |
| RabbitMQ | 1.0.3 | Message Queue |
| Nodemailer | 8.0.6 | Email Service |
| Bcrypt | 3.0.3 | Password Hashing |
| QRCode | 1.5.4 | QR Code Generation |
| Morgan | 1.10.1 | HTTP Logging |
| CORS | 2.8.6 | Cross-Origin Resource Sharing |

### Frontend
| Công Nghệ | Phiên Bản | Mục Đích |
|-----------|----------|---------|
| React | 19.2.4 | UI Framework |
| Vite | 5.x | Build Tool |
| Redux Toolkit | 2.11.2 | State Management |
| TailwindCSS | 4.2.1 | CSS Framework |
| Axios | 1.13.6 | HTTP Client |
| React Router | 7.13.1 | Routing |
| Socket.io Client | 4.8.3 | Real-time Client |
| Framer Motion | 12.38.0 | Animation Library |
| Lucide React | 1.8.0 | Icon Library |
| DOMPurify | 3.4.1 | HTML Sanitization |
| Vitest | Latest | Testing Framework |

### DevOps & Docker
- **Docker Compose**: Orchestration
- **Docker**: Containerization
- **.env**: Environment Configuration

---

## 📁 Cấu Trúc Thư Mục

```
web xem phim/
│
├── backend/                          # Backend Node.js/Express
│   ├── src/
│   │   ├── config/                   # Configuration
│   │   │   ├── db.js                 # MongoDB Connection
│   │   │   ├── rabbitmq.js           # RabbitMQ Setup
│   │   │   └── socket.js             # Socket.io Configuration
│   │   │
│   │   ├── controllers/              # Business Logic
│   │   │   ├── movieController.js    # Movie Logic
│   │   │   ├── bookingController.js  # Booking Logic
│   │   │   ├── showtimeController.js # Showtime Logic
│   │   │   └── adminController.js    # Admin Logic
│   │   │
│   │   ├── models/                   # Mongoose Schemas
│   │   │   ├── User.js               # User Schema
│   │   │   ├── Movie.js              # Movie Schema
│   │   │   ├── Showtime.js           # Showtime Schema
│   │   │   ├── Booking.js            # Booking Schema
│   │   │   ├── Ticket.js             # Ticket Schema
│   │   │   ├── Comment.js            # Comment Schema
│   │   │   ├── Room.js               # Cinema Room Schema
│   │   │   ├── Seat.js               # Seat Schema
│   │   │   ├── Cinema.js             # Cinema Schema
│   │   │   └── History.js            # Watch History Schema
│   │   │
│   │   ├── routes/                   # API Routes
│   │   │   ├── auth.js               # Authentication Routes
│   │   │   ├── movieRoutes.js        # Movie CRUD
│   │   │   ├── showtimeRoutes.js     # Showtime CRUD
│   │   │   ├── bookingRoutes.js      # Booking CRUD
│   │   │   ├── comments.js           # Comment Routes
│   │   │   ├── history.js            # History Routes
│   │   │   ├── admin.js              # Admin Panel Routes
│   │   │   └── ai.js                 # AI Routes
│   │   │
│   │   ├── services/                 # Business Services
│   │   │   ├── emailService.js       # Email Sending
│   │   │   ├── orderConsumer.js      # RabbitMQ Consumer
│   │   │   └── scheduleService.js    # Scheduled Tasks
│   │   │
│   │   ├── middleware/               # Express Middleware
│   │   │   ├── authMiddleware.js     # JWT Authentication
│   │   │   └── errorHandler.js       # Global Error Handler
│   │   │
│   │   └── dto/                      # Data Transfer Objects
│   │
│   ├── __tests__/                    # Unit Tests
│   │   ├── auth.test.js
│   │   └── movies.test.js
│   │
│   ├── server.js                     # Express Server Entry Point
│   ├── package.json                  # Dependencies & Scripts
│   ├── jest.config.json              # Jest Configuration
│   ├── Dockerfile                    # Docker Image Definition
│   └── .env.example                  # Environment Variables Template
│
├── frontend/                         # React/Vite Frontend
│   ├── src/
│   │   ├── pages/                    # Page Components
│   │   │   ├── Home.jsx              # Homepagecd backend
npm install
node server.jscd frontend
npm install
npm run devcd frontend
npm install
npm run devcd backend
npm install
node server.js
│   │   │   ├── MovieDetails.jsx      # Movie Details Page
│   │   │   ├── Search.jsx            # Search Page
│   │   │   ├── CategoryPage.jsx      # Category/Genre/Country Page
│   │   │   ├── NowPlayingPage.jsx    # Now Playing Movies
│   │   │   ├── BookingPage.jsx       # Booking Page
│   │   │   ├── Watchlist.jsx         # User Watchlist
│   │   │   ├── History.jsx           # Watch History
│   │   │   ├── Dashboard.jsx         # User Dashboard
│   │   │   ├── Auth.jsx              # Login/Register
│   │   │   └── AdminDashboard.jsx    # Admin Panel
│   │   │
│   │   ├── components/               # Reusable Components
│   │   │   ├── MovieCard.jsx         # Movie Card Component
│   │   │   ├── CustomCursor.jsx      # Custom Mouse Cursor
│   │   │   ├── HeroCanvas.jsx        # 3D Hero Section
│   │   │   ├── CommentSection.jsx    # Comment Component
│   │   │   └── layout/
│   │   │       ├── MainLayout.jsx    # Main Layout Wrapper
│   │   │       ├── Navbar.jsx        # Navigation Bar
│   │   │       └── Footer.jsx        # Footer
│   │   │
│   │   ├── contexts/                 # React Contexts
│   │   │   ├── LanguageContext.jsx   # Language/i18n Context
│   │   │   ├── ThemeContext.jsx      # Dark/Light Theme
│   │   │   └── NotificationContext.jsx # Notifications
│   │   │
│   │   ├── hooks/                    # Custom Hooks
│   │   │   ├── useHomeData.js        # Fetch Home Page Data
│   │   │   ├── useWatchlist.js       # Watchlist Management
│   │   │   ├── useComments.js        # Comment Management
│   │   │   └── useCategoryData.js    # Category Data
│   │   │
│   │   ├── api/                      # API Integration
│   │   │   ├── apiClient.js          # Axios Configuration
│   │   │   └── ophimClient.js        # Third-party API Client
│   │   │
│   │   ├── redux/                    # Redux Store
│   │   │   ├── store.js              # Redux Store Configuration
│   │   │   ├── movieSlice.js         # Movie Reducer
│   │   │   └── [other slices]        # Other Reducers
│   │   │
│   │   ├── assets/                   # Images, Fonts, etc.
│   │   │
│   │   ├── App.jsx                   # Root Component
│   │   ├── main.jsx                  # React Entry Point
│   │   └── index.css                 # Global Styles
│   │
│   ├── public/                       # Static Files
│   │   ├── index.html
│   │   ├── cinematic.html
│   │   └── assets/
│   │
│   ├── __tests__/                    # Frontend Tests
│   │   ├── MovieCard.test.jsx
│   │   ├── useWatchlist.test.js
│   │   └── setup.js
│   │
│   ├── package.json                  # Dependencies & Scripts
│   ├── vite.config.js                # Vite Configuration
│   ├── vitest.config.js              # Vitest Configuration
│   ├── eslint.config.js              # ESLint Configuration
│   ├── Dockerfile                    # Docker Image
│   └── .env.example                  # Environment Template
│
├── docker-compose.yml                # Docker Compose Configuration
├── start_servers.bat                 # Windows Start Script
├── project_summary.md                # Project Summary
└── PROJECT_DOCUMENTATION.md          # This File
```

---

## 🖥️ Backend - Node.js/Express

### Entry Point: `server.js`

**Chức năng chính:**
- ✅ Khởi tạo Express Server
- ✅ Kết nối MongoDB
- ✅ Kết nối RabbitMQ
- ✅ Khởi tạo Socket.io cho real-time
- ✅ Load các middleware (CORS, JSON, Morgan)
- ✅ Đăng ký tất cả các routes
- ✅ Xử lý lỗi global

### Cấu Trúc Backend

#### Controllers
Xử lý business logic cho mỗi feature:
- **movieController.js**: Tìm phim, lấy chi tiết phim, tạo/sửa/xoá phim
- **bookingController.js**: Tạo đặt vé, lấy danh sách đặt vé, hủy đặt vé
- **showtimeController.js**: Quản lý các suất chiếu
- **adminController.js**: Quản trị hệ thống, thống kê

#### Models (MongoDB Schemas)
```javascript
// Ví dụ User Schema
User {
  _id: ObjectId
  email: String (unique)
  password: String (hashed)
  fullName: String
  avatar: String (URL)
  role: String (user|admin)
  createdAt: Date
  updatedAt: Date
}

// Movie Schema
Movie {
  _id: ObjectId
  title: String
  description: String
  poster: String (URL)
  banner: String (URL)
  duration: Number (minutes)
  releaseDate: Date
  rating: Number (0-10)
  genre: [String]
  director: String
  cast: [String]
  language: String
  quality: String (720p|1080p|4K)
  createdAt: Date
  updatedAt: Date
}

// Booking Schema
Booking {
  _id: ObjectId
  userId: ObjectId (Reference to User)
  showtimeId: ObjectId (Reference to Showtime)
  seats: [String] (seat numbers)
  totalPrice: Number
  status: String (pending|confirmed|cancelled)
  paymentMethod: String
  createdAt: Date
  updatedAt: Date
}
```

#### Routes
```
/api/auth
  POST   /register        - Register user
  POST   /login           - Login user
  POST   /refresh         - Refresh token
  GET    /profile         - Get user profile
  POST   /logout          - Logout user

/api/movies
  GET    /               - Get all movies (with pagination/filtering)
  GET    /:id            - Get movie details
  POST   /               - Create movie (admin only)
  PUT    /:id            - Update movie (admin only)
  DELETE /:id            - Delete movie (admin only)

/api/showtimes
  GET    /               - Get all showtimes
  GET    /:id            - Get showtime details
  POST   /               - Create showtime (admin only)
  PUT    /:id            - Update showtime (admin only)
  DELETE /:id            - Delete showtime (admin only)

/api/bookings
  POST   /               - Create new booking
  GET    /               - Get user bookings
  GET    /:id            - Get booking details
  DELETE /:id            - Cancel booking

/api/comments
  GET    /movie/:movieId - Get comments for movie
  POST   /               - Create comment
  PUT    /:id            - Update comment
  DELETE /:id            - Delete comment

/api/history
  GET    /               - Get watch history
  POST   /               - Add to history
  DELETE /:id            - Remove from history

/api/admin
  GET    /stats          - Get system statistics
  GET    /users          - Get all users (admin only)
  PUT    /users/:id      - Update user (admin only)
  DELETE /users/:id      - Delete user (admin only)

/api/ai
  POST   /recommend      - Get AI recommendations
```

### Configuration Files

#### `config/db.js` - MongoDB Connection
```javascript
// Kết nối MongoDB sử dụng Mongoose
// Environment: MONGODB_URI
```

#### `config/socket.js` - Socket.io Setup
```javascript
// Real-time events:
// - user:online/offline
// - booking:updated
// - comment:new
```

#### `config/rabbitmq.js` - RabbitMQ Setup
```javascript
// Message Queue cho:
// - Order processing
// - Email notifications
// - Background tasks
```

### Middleware
- **authMiddleware.js**: Xác thực JWT, kiểm tra quyền hạn
- **errorHandler.js**: Xử lý lỗi global, trả về response chuẩn

### Services
- **emailService.js**: Gửi email (xác nhận, đặt vé, etc.)
- **orderConsumer.js**: Xử lý message từ RabbitMQ
- **scheduleService.js**: Scheduled tasks (cleanup, reports)

---

## ⚛️ Frontend - React/Vite

### Entry Point: `main.jsx`

**Chức năng chính:**
- ✅ Khởi tạo React Root Component
- ✅ Setup Redux Store
- ✅ Setup Context Providers (Theme, Language, Notification)
- ✅ Mount to DOM

### App Structure

#### Pages (11 trang chính)

1. **Home.jsx** - Trang chủ
   - Hiển thị danh sách phim
   - Hiển thị phim đang chiếu, sắp chiếu
   - Hero banner, featured movies

2. **MovieDetails.jsx** - Chi tiết phim
   - Thông tin phim (mô tả, trailer, cast)
   - Bình luận, đánh giá
   - Chọn suất chiếu để đặt vé

3. **BookingPage.jsx** - Đặt vé
   - Chọn ghế ngồi
   - Nhập thông tin khách hàng
   - Thanh toán

4. **Search.jsx** - Tìm kiếm phim
   - Form tìm kiếm
   - Lọc theo thể loại, năm, ngôn ngữ
   - Hiển thị kết quả

5. **CategoryPage.jsx** - Danh mục/Thể loại/Quốc gia
   - Hiển thị phim theo thể loại
   - Hiển thị phim theo quốc gia
   - Pagination

6. **NowPlayingPage.jsx** - Phim đang chiếu
   - Danh sách phim đang chiếu rạp
   - Thông tin suất chiếu

7. **Watchlist.jsx** - Danh sách theo dõi
   - Phim đã lưu của người dùng
   - Quản lý wishlist

8. **History.jsx** - Lịch sử xem
   - Phim đã xem
   - Tiếp tục xem từ lúc dừng

9. **Dashboard.jsx** - Dashboard người dùng
   - Thông tin cá nhân
   - Đặt vé gần đây
   - Watchlist
   - Lịch sử xem

10. **Auth.jsx** - Đăng ký/Đăng nhập
    - Form đăng ký
    - Form đăng nhập
    - Quên mật khẩu

11. **AdminDashboard.jsx** - Bảng điều khiển quản trị
    - Quản lý phim (thêm, sửa, xoá)
    - Quản lý người dùng
    - Thống kê, báo cáo

#### Components (Reusable)
- **MovieCard.jsx**: Thẻ hiển thị phim (poster, tên, rating)
- **CommentSection.jsx**: Phần bình luận
- **CustomCursor.jsx**: Con trỏ chuột tùy chỉnh
- **HeroCanvas.jsx**: Canvas 3D cho hero section
- **layout/Navbar.jsx**: Navigation bar top
- **layout/Footer.jsx**: Footer
- **layout/MainLayout.jsx**: Layout wrapper cho tất cả pages

#### Hooks (Custom Hooks)
```javascript
// useHomeData() - Fetch dữ liệu homepage
// useWatchlist() - Quản lý watchlist
// useComments() - Quản lý bình luận
// useCategoryData() - Fetch dữ liệu danh mục
```

#### Contexts
```javascript
// LanguageContext - Đa ngôn ngữ (EN, VI)
// ThemeContext - Dark/Light mode
// NotificationContext - Toast notifications
```

#### Redux (State Management)
```javascript
// store.js - Redux store configuration
// movieSlice.js - Movie state & actions
// [other slices] - Other features

// State structure:
{
  movies: {
    list: [],
    detail: null,
    loading: false,
    error: null
  },
  user: {
    authenticated: false,
    profile: null,
    role: 'user'
  },
  ui: {
    theme: 'dark',
    language: 'vi'
  }
}
```

#### API Integration

**apiClient.js** - Axios instance
```javascript
// Base URL: http://localhost:5000/api
// Auto-attach JWT token to requests
// Global error handling
```

**ophimClient.js** - Third-party API
- External movie data source

#### Testing
- **vitest** - Testing framework
- Test files in `__tests__/`:
  - MovieCard.test.jsx
  - useWatchlist.test.js
  - setup.js (test configuration)

### Styling
- **TailwindCSS 4.2.1** - Utility-first CSS
- **Framer Motion** - Animations
- **Lucide React** - Icons
- **Custom CSS** - index.css, component-level styles

---

## 🗄️ Database - MongoDB

### Connection
```javascript
// URL: mongodb://mongo:27017/web_xem_phim
// Running in Docker container "mongo"
// Port: 27017
```

### Collections (Tables)

| Collection | Purpose | Fields |
|-----------|---------|--------|
| users | User accounts | email, password, fullName, role, avatar |
| movies | Movie catalog | title, description, genre, rating, duration |
| showtimes | Cinema showtimes | movieId, cinemaId, startTime, endTime, price |
| bookings | Ticket bookings | userId, showtimeId, seats, totalPrice, status |
| tickets | Tickets issued | bookingId, seatNumber, status, qrCode |
| comments | User reviews | userId, movieId, rating, content, timestamp |
| rooms | Cinema rooms | cinemaId, name, capacity, rows, columns |
| seats | Seat information | roomId, seatNumber, row, column, type, status |
| cinemas | Cinema locations | name, address, city, contact, rooms |
| histories | Watch history | userId, movieId, watchedAt, duration |
| accesslogs | Access logs | userId, action, timestamp, ipAddress |

### Indexes
- `users.email` - Unique index
- `movies.title` - Text index for search
- `bookings.userId` - Index for user queries
- `showtimes.movieId` - Index for movie queries

---

## 🚀 Cách Chạy Dự Án

### Yêu Cầu Hệ Thống
- **Node.js**: v18+ (LTS)
- **npm** hoặc **yarn**: Package manager
- **Docker** & **Docker Compose**: (optional, for containerized setup)
- **MongoDB**: v6+ (local hoặc Docker)

### Phương Pháp 1: Chạy Local (Recommended)

#### 1. Clone Repository
```bash
cd d:\code\web xem phim
```

#### 2. Backend Setup
```bash
cd backend
npm install
```

**Create .env file:**
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/web_xem_phim
JWT_SECRET=your_secret_key_here_change_me
NODE_ENV=development
RABBITMQ_URL=amqp://localhost:5672
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
```

**Start Backend:**
```bash
npm run dev          # Development with auto-reload
# or
npm start            # Production mode
```

Backend sẽ chạy tại: **http://localhost:5000**

#### 3. Frontend Setup
```bash
cd ../frontend
npm install
```

**Create .env file:**
```env
VITE_API_URL=http://localhost:5000/api
```

**Start Frontend:**
```bash
npm run dev
```

Frontend sẽ chạy tại: **http://localhost:5173**

#### 4. MongoDB Setup (Local)
Option A: Using MongoDB locally
```bash
# Windows
mongod              # Start MongoDB service

# or use MongoDB Atlas (Cloud)
```

Option B: Using Docker
```bash
docker run -d -p 27017:27017 --name mongodb mongo:6
```

### Phương Pháp 2: Docker Compose (Complete Setup)

```bash
# Start all services (MongoDB, Backend, Frontend)
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

Services sẽ chạy tại:
- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- MongoDB: localhost:27017

### Phương Pháp 3: Windows Script

```bash
# Run start_servers.bat (từ folder gốc)
.\start_servers.bat
```

This opens Backend & Frontend in separate terminal windows.

---

## 📡 APIs & Endpoints

### Authentication
```
POST   /api/auth/register
       Body: { email, password, fullName }
       Response: { success, token, user }

POST   /api/auth/login
       Body: { email, password }
       Response: { success, token, user }

POST   /api/auth/refresh
       Headers: { Authorization: Bearer <token> }
       Response: { success, token }

GET    /api/auth/profile
       Headers: { Authorization: Bearer <token> }
       Response: { success, user }

POST   /api/auth/logout
       Headers: { Authorization: Bearer <token> }
       Response: { success }
```

### Movies
```
GET    /api/movies?page=1&limit=10&genre=action
       Response: { success, data: [movies], total, pages }

GET    /api/movies/:id
       Response: { success, data: movie }

POST   /api/movies
       Headers: { Authorization: Bearer <admin_token> }
       Body: { title, description, genre, ... }
       Response: { success, data: movie }

PUT    /api/movies/:id
       Headers: { Authorization: Bearer <admin_token> }
       Body: { title, description, ... }
       Response: { success, data: movie }

DELETE /api/movies/:id
       Headers: { Authorization: Bearer <admin_token> }
       Response: { success }
```

### Showtimes
```
GET    /api/showtimes?movieId=xxx&date=2024-05-20
       Response: { success, data: [showtimes] }

GET    /api/showtimes/:id
       Response: { success, data: showtime }

POST   /api/showtimes
       Headers: { Authorization: Bearer <admin_token> }
       Body: { movieId, cinemaId, startTime, endTime, price, ... }
       Response: { success, data: showtime }

PUT    /api/showtimes/:id
       Headers: { Authorization: Bearer <admin_token> }
       Response: { success, data: showtime }

DELETE /api/showtimes/:id
       Headers: { Authorization: Bearer <admin_token> }
       Response: { success }
```

### Bookings
```
POST   /api/bookings
       Headers: { Authorization: Bearer <token> }
       Body: { showtimeId, seats: [A1, A2, ...], paymentMethod }
       Response: { success, data: booking }

GET    /api/bookings
       Headers: { Authorization: Bearer <token> }
       Response: { success, data: [bookings] }

GET    /api/bookings/:id
       Headers: { Authorization: Bearer <token> }
       Response: { success, data: booking }

DELETE /api/bookings/:id
       Headers: { Authorization: Bearer <token> }
       Response: { success }
```

### Comments
```
GET    /api/comments/movie/:movieId
       Response: { success, data: [comments] }

POST   /api/comments
       Headers: { Authorization: Bearer <token> }
       Body: { movieId, rating, content }
       Response: { success, data: comment }

PUT    /api/comments/:id
       Headers: { Authorization: Bearer <token> }
       Body: { rating, content }
       Response: { success, data: comment }

DELETE /api/comments/:id
       Headers: { Authorization: Bearer <token> }
       Response: { success }
```

### History
```
GET    /api/history
       Headers: { Authorization: Bearer <token> }
       Response: { success, data: [history] }

POST   /api/history
       Headers: { Authorization: Bearer <token> }
       Body: { movieId, duration }
       Response: { success, data: history }

DELETE /api/history/:id
       Headers: { Authorization: Bearer <token> }
       Response: { success }
```

### Admin
```
GET    /api/admin/stats
       Headers: { Authorization: Bearer <admin_token> }
       Response: { success, data: statistics }

GET    /api/admin/users
       Headers: { Authorization: Bearer <admin_token> }
       Response: { success, data: [users] }

PUT    /api/admin/users/:id
       Headers: { Authorization: Bearer <admin_token> }
       Body: { role, status, ... }
       Response: { success, data: user }

DELETE /api/admin/users/:id
       Headers: { Authorization: Bearer <admin_token> }
       Response: { success }
```

---

## ⭐ Tính Năng Hiện Tại

### ✅ Features Implemented

#### Backend
- [x] User Authentication (Register, Login, JWT)
- [x] Movie Management (CRUD operations)
- [x] Showtime Management
- [x] Booking System
- [x] Comment & Rating System
- [x] Watch History Tracking
- [x] Admin Dashboard Backend
- [x] Real-time Updates (Socket.io)
- [x] Message Queue (RabbitMQ)
- [x] Email Notifications
- [x] Error Handling & Logging

#### Frontend
- [x] Homepage with Movie Catalog
- [x] Movie Details Page
- [x] Search & Filter Movies
- [x] Category/Genre Pages
- [x] Booking System UI
- [x] User Dashboard
- [x] Watch History
- [x] Watchlist/Favorites
- [x] Comment & Rating UI
- [x] Admin Dashboard
- [x] Authentication (Login/Register)
- [x] Dark/Light Theme
- [x] Responsive Design
- [x] Custom Cursor
- [x] 3D Hero Animation

### 🔄 Features In Progress
- [ ] Payment Gateway Integration (Stripe, VNPay)
- [ ] Voucher & Discount System
- [ ] Advanced Recommendation Engine
- [ ] Video Player Streaming
- [ ] Multiple Language Support (Full i18n)

---

## 🎯 Hướng Phát Triển Tiếp

### Short Term (1-2 months)
1. **Payment Integration**
   - Stripe integration
   - VNPay (Vietnam payment gateway)
   - Order confirmation emails

2. **Video Streaming**
   - Integrate video player (HLS.js, Plyr)
   - Stream from S3 or CDN
   - Adaptive bitrate streaming

3. **Voucher System**
   - Create discount codes
   - Apply vouchers during booking
   - Track usage

4. **Notifications**
   - Push notifications
   - Email notifications
   - In-app notifications

### Medium Term (3-6 months)
1. **AI & Recommendations**
   - Collaborative filtering
   - Content-based recommendations
   - Trending movies algorithm

2. **Social Features**
   - User reviews & ratings
   - Follow other users
   - Share on social media
   - Watch parties

3. **Mobile App**
   - React Native version
   - Offline download
   - Mobile payments

4. **Analytics**
   - User behavior tracking
   - Revenue reports
   - Popular movies analysis
   - Conversion funnels

### Long Term (6-12 months)
1. **Advanced Admin Features**
   - Analytics dashboard
   - Revenue management
   - User segmentation
   - A/B testing

2. **Scalability**
   - Microservices architecture
   - Kubernetes deployment
   - Load balancing
   - Caching (Redis)

3. **Content Delivery**
   - Multi-language support
   - Subtitles (SRT, VTT)
   - Regional content management
   - DRM (Digital Rights Management)

---

## 📝 Tiêu Chuẩn Code

### Backend Code Style

#### File Naming
```
✓ controllers/movieController.js
✓ routes/movieRoutes.js
✓ models/Movie.js
✗ MovieController.js (không sử dụng PascalCase cho files)
```

#### Function Naming
```javascript
// ✓ Good
async function getMovieById(movieId) { }
async function createBooking(bookingData) { }
function validateEmail(email) { }

// ✗ Bad
async function GetMovieById() { }
async function CreateBooking() { }
```

#### Constants
```javascript
// ✓ Good
const MAX_BOOKING_SEATS = 10;
const TICKET_PRICE = 100000;
const TOKEN_EXPIRY = '7d';

// ✗ Bad
const maxBookingSeats = 10;
const ticket_price = 100000;
```

#### Error Handling
```javascript
// ✓ Good
try {
  const movie = await Movie.findById(id);
  if (!movie) {
    return res.status(404).json({ success: false, message: 'Movie not found' });
  }
} catch (error) {
  console.error('Error fetching movie:', error);
  res.status(500).json({ success: false, message: 'Internal server error' });
}

// ✗ Bad
Movie.findById(id, (err, movie) => { });  // Callback hell
```

### Frontend Code Style

#### Component Naming
```
✓ MovieCard.jsx
✓ CommentSection.jsx
✓ layout/Navbar.jsx
✗ movieCard.jsx
✗ comment_section.jsx
```

#### Component Structure
```javascript
// ✓ Good
function MovieCard({ movie, onSelect }) {
  const [expanded, setExpanded] = useState(false);
  
  const handleClick = () => setExpanded(!expanded);
  
  return (
    <div onClick={handleClick}>
      {/* JSX */}
    </div>
  );
}

export default MovieCard;

// ✗ Bad
function movieCard(props) {
  return <div>{props.movie.title}</div>;
}
```

#### Props & Prop Types
```javascript
// ✓ Good
function MovieCard({ movie, rating, onSelect }) {
  // Use destructuring
}

// ✗ Bad
function MovieCard(props) {
  const movie = props.movie;
  const rating = props.rating;
}
```

#### Hooks Usage
```javascript
// ✓ Good
function useMovieData(movieId) {
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMovie();
  }, [movieId]);

  return { movie, loading, error };
}

// ✗ Bad
function useMovieData() {
  const [state, setState] = useState({});
  // Don't use one state for multiple values
}
```

### General Guidelines

#### Comments
```javascript
// ✓ Good
// Fetch all movies with pagination
async function getAllMovies(page, limit) { }

// Complex logic needs explanation
const isValidBooking = hasSelectedSeats && hasValidPayment && !isExpired;

// ✗ Bad
// Get movies (obvious from function name)
async function getAllMovies() { }
```

#### Commit Messages
```
✓ "feat: add movie search functionality"
✓ "fix: resolve booking date validation bug"
✓ "refactor: optimize database query performance"
✓ "docs: update API documentation"

✗ "update code"
✗ "fix bug"
✗ "changes"
```

#### Console Logs
```javascript
// ✓ Good (development only, use logger in production)
console.log('Movie fetched:', movie);

// ✗ Bad (remove before commit)
console.log('xxx');
console.log(data);
```

### Testing Standards

#### Unit Tests
```javascript
// ✓ Good
describe('MovieCard', () => {
  it('should display movie title', () => {
    render(<MovieCard movie={{ title: 'Inception' }} />);
    expect(screen.getByText('Inception')).toBeInTheDocument();
  });

  it('should call onSelect when clicked', () => {
    const onSelect = jest.fn();
    render(<MovieCard movie={{}} onSelect={onSelect} />);
    fireEvent.click(screen.getByRole('button'));
    expect(onSelect).toHaveBeenCalled();
  });
});
```

#### API Response Format
```javascript
// ✓ Good
{
  "success": true,
  "data": { /* data */ },
  "message": "Operation successful"
}

{
  "success": false,
  "message": "Error message",
  "error": { /* error details */ }
}

// ✗ Bad
{
  "status": "ok",
  "result": { },
  "msg": "Success"
}
```

---

## 📚 Additional Resources

### Useful Commands

#### Backend
```bash
npm run dev              # Development mode with auto-reload
npm run start            # Production mode
npm run test             # Run Jest tests
npm run test:coverage    # Generate coverage report
```

#### Frontend
```bash
npm run dev              # Start dev server
npm run build            # Build for production
npm run preview          # Preview production build
npm run lint             # Check linting
npm run lint:fix         # Fix linting issues
npm run test             # Run Vitest tests
npm run test:watch       # Run tests in watch mode
npm run test:coverage    # Generate coverage report
```

#### Docker
```bash
docker-compose up -d              # Start all services
docker-compose down               # Stop all services
docker-compose logs -f            # View logs
docker-compose logs backend       # View backend logs
docker-compose ps                 # View running services
```

### Environment Variables

**Backend (.env)**
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/web_xem_phim
JWT_SECRET=your_secret_key
NODE_ENV=development
RABBITMQ_URL=amqp://localhost:5672
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
CORS_ORIGIN=http://localhost:5173
```

**Frontend (.env)**
```
VITE_API_URL=http://localhost:5000/api
VITE_ENVIRONMENT=development
```

### Debug Tips

#### Backend Debugging
```bash
# Start with debugging flags
node --inspect server.js

# In Chrome: chrome://inspect
```

#### Frontend Debugging
- Use React Developer Tools browser extension
- Use Redux DevTools for state management
- Check Network tab in browser DevTools

---

## 🤝 Contributing

1. Create feature branch: `git checkout -b feature/feature-name`
2. Commit changes: `git commit -m "feat: add feature"`
3. Push to branch: `git push origin feature/feature-name`
4. Create Pull Request

---

## 📞 Support & Contact

For questions or issues:
1. Check this documentation
2. Review existing code
3. Create issue in repository
4. Contact development team

---

**Last Updated**: April 26, 2026
**Project Version**: 1.0.0
**Team**: NOVACINE Development Team

---

