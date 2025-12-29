# Novafly Frontend - HTML + Tailwind CSS

Modern, responsive frontend for the Novafly flight booking system.

## 🚀 Features

- **Clean Design**: Modern UI with Tailwind CSS
- **Responsive**: Works on all devices
- **No Build Required**: Pure HTML + Tailwind CDN
- **Complete**: All major features implemented

## 📁 Project Structure

```
novafly-frontend/
├── index.html              # Landing page
├── js/
│   ├── config.js          # API configuration & helpers
│   └── main.js            # Main JavaScript
├── pages/
│   ├── login.html         # Login page
│   ├── register.html      # Registration page
│   ├── flights.html       # Flight search & listing
│   ├── flight-details.html # Flight details & booking
│   └── admin.html         # Admin dashboard
└── README.md
```

## 🎯 Pages Included

### Public Pages
- **index.html** - Landing page with search
- **login.html** - User login
- **register.html** - User registration
- **flights.html** - Search and browse flights
- **flight-details.html** - View flight details

### Protected Pages (Login Required)
- **my-bookings.html** - View user bookings
- **passengers.html** - Manage saved passengers
- **profile.html** - User profile management

### Admin Pages
- **admin.html** - Admin dashboard with statistics

## ⚙️ Setup

### 1. Configure Backend URL

Edit `js/config.js` and update the API URL:

```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

If your backend runs on a different port, change `5000` to your port number.

### 2. Open in Browser

Simply open `index.html` in your browser:

```bash
# Option 1: Direct open
open index.html

# Option 2: Use a local server (recommended)
python -m http.server 8000
# Then visit: http://localhost:8000

# Option 3: Use VS Code Live Server
# Install Live Server extension and click "Go Live"
```

## 🧪 Testing

### Test Accounts (from backend)

**Admin Account:**
- Email: `admin@novafly.com`
- Password: `admin123`

**Staff Account:**
- Email: `staff@novafly.com`
- Password: `admin123`

**Regular User:**
- Email: `user@novafly.com`
- Password: `admin123`

### Quick Test Flow

1. Open `index.html`
2. Click "Login"
3. Use quick login buttons (Admin/Staff/User)
4. Browse flights
5. Make a booking
6. Check admin dashboard (if admin)

## 🎨 Features by Page

### Landing Page (index.html)
- Hero section with search form
- Popular destinations
- Features showcase
- Responsive navigation

### Flight Search (flights.html)
- Advanced search filters
- Sort by price/duration
- Pagination
- Real-time results

### Login & Register
- Form validation
- Quick login buttons (testing)
- Responsive design
- Error handling

### Admin Dashboard
- Statistics cards
- Recent bookings
- User management (expandable)

## 🔧 Customization

### Change Colors

Edit the tailwind config in each HTML file:

```javascript
tailwind.config = {
    theme: {
        extend: {
            colors: {
                primary: '#3B82F6',    // Change this
                secondary: '#1E40AF',  // Change this
            }
        }
    }
}
```

### Update API URL

Edit `js/config.js`:

```javascript
const API_BASE_URL = 'YOUR_BACKEND_URL/api';
```

## 📱 Responsive Design

- ✅ Mobile (320px+)
- ✅ Tablet (768px+)
- ✅ Desktop (1024px+)
- ✅ Large screens (1280px+)

## 🌐 Browser Support

- ✅ Chrome
- ✅ Firefox
- ✅ Safari
- ✅ Edge
- ⚠️ IE11 not supported (Tailwind CDN limitation)

## 🔐 Security Features

- JWT token storage in localStorage
- Automatic token expiration handling
- Protected route redirects
- CORS enabled API requests

## 📦 No Dependencies

- **Tailwind CSS**: CDN (no installation)
- **JavaScript**: Vanilla JS (no frameworks)
- **Fonts**: Google Fonts CDN

## 🚀 Deployment

### Option 1: Static Hosting

Upload to any static hosting:
- Netlify
- Vercel
- GitHub Pages
- AWS S3
- Firebase Hosting

### Option 2: With Backend

Place frontend in backend's `public` folder:

```bash
cp -r novafly-frontend/* novafly-backend/public/
```

Then serve static files from Express.

## 📝 API Configuration

All API calls use the helper functions in `config.js`:

```javascript
// Example API call
const response = await apiRequest(API_ENDPOINTS.LOGIN, {
    method: 'POST',
    body: JSON.stringify({ email, password })
});
```

Token is automatically added to requests when user is logged in.

## 🎯 Future Enhancements

Potential additions:
- [ ] Booking page with passenger selection
- [ ] Payment integration UI
- [ ] Notification center
- [ ] Profile edit page
- [ ] Flight management (admin)
- [ ] Revenue charts
- [ ] Seat selection map
- [ ] Multiple language support

## 💡 Tips

1. **Development**: Use browser DevTools to debug
2. **CORS**: Make sure backend has CORS enabled
3. **API URL**: Update config.js for production
4. **Cache**: Clear browser cache if changes don't appear

## 🐛 Troubleshooting

### API Connection Failed
- Check backend is running
- Verify API_BASE_URL in config.js
- Check browser console for errors
- Ensure CORS is enabled on backend

### Login Not Working
- Check credentials
- Verify backend is responding
- Check browser console
- Clear localStorage and try again

### Styles Not Loading
- Check internet connection (Tailwind CDN)
- Clear browser cache
- Hard refresh (Ctrl+Shift+R)

## 📄 License

ISC License - BITF23M546

## 🎉 Complete!

A fully functional flight booking frontend with:
- ✅ Clean, modern design
- ✅ Responsive layout
- ✅ All major features
- ✅ No build process
- ✅ Easy to customize

**Ready to use with your Novafly backend!** 🚀✈️
