# PixelMart — Client Side

A modern, responsive digital marketplace where users can discover, purchase, and download digital products. PixelMart also provides creators with tools to publish and manage their digital products.

## 🌐 Live Website

**Live URL:** https://pixelmart-client-omega.vercel.app/

**Backend API:** https://pixelmart-server-lemon.vercel.app/api/v1

## 📌 Project Overview

PixelMart is a full-stack digital marketplace designed for buyers, sellers, and administrators.

Buyers can explore digital products, purchase them securely, download purchased products, manage wishlists, and submit product reviews.

Sellers can apply for seller access, upload digital products, and manage their products and sales. Administrators can manage users, products, orders, and seller applications.

The platform also includes an AI-powered shopping assistant to help users discover suitable products based on their requirements and budget.

## ✨ Key Features

### Public Features
- Responsive and modern homepage.
- Explore approved digital products.
- Search products by keywords.
- Filter products by category, price, rating, and file type.
- Sort and paginate product listings.
- View detailed product information.
- Discover trending products and featured creators.
- About, Categories, Contact, and FAQ sections.

### Authentication
- User registration and login.
- Better Auth session management.
- Role-based dashboard navigation.
- Protected routes for authenticated users.

### Buyer Features
- Buyer dashboard with purchase statistics.
- Browse and purchase digital products.
- Secure Stripe Checkout integration.
- View order history.
- Download purchased digital products.
- Add and remove wishlist items.
- Submit ratings and reviews for purchased products.
- Manage personal profile.

### Seller Features
- Apply to become a seller.
- Access seller dashboard after approval.
- Upload and manage digital products.
- Track product sales and earnings.
- View product reviews and ratings.

### Admin Features
- Admin dashboard and statistics.
- Manage users and sellers.
- Review seller applications.
- Approve or reject products.
- Manage categories and orders.

### AI Shopping Assistant
- Gemini AI-powered product recommendations.
- Recommendations based on user queries.
- Uses actual marketplace product information.
- Budget-based product suggestions.
- Loading indicators and error handling.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Next.js 16 | React framework |
| React | User interface |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| shadcn/ui | UI components |
| Motion | Animations |
| Better Auth | Authentication |
| Stripe | Online payments |
| Lucide React | Icons |
| Cloudinary | Image and asset management |
| Vercel | Deployment |

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone <YOUR_CLIENT_GITHUB_REPOSITORY_URL>
```

### 2. Navigate to the Project

```bash
cd pixelmart
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:5000
```

For production, configure the following values in Vercel:

```env
NEXT_PUBLIC_API_URL=https://pixelmart-server-lemon.vercel.app/api/v1
NEXT_PUBLIC_BETTER_AUTH_URL=https://pixelmart-server-lemon.vercel.app
```

### 5. Run the Development Server

```bash
npm run dev --webpack
```

Open http://localhost:3000 in your browser.

### 6. Build for Production

```bash
npm run build
```

## 📁 Project Structure

```text
pixelmart/
├── public/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   ├── (dashboard)/
│   │   ├── products/
│   │   ├── categories/
│   │   ├── about/
│   │   └── layout.tsx
│   ├── components/
│   │   ├── shared/
│   │   ├── ui/
│   │   └── ...
│   ├── hooks/
│   ├── lib/
│   └── ...
├── .env.local
├── package.json
└── README.md
```

## 🔐 Security

- Environment variables are used for configuration.
- Protected pages require authentication.
- Role-based access controls dashboard navigation.
- Payment processing is handled through Stripe.
- Sensitive API credentials are never stored in frontend source code.

## 🚀 Deployment

The client application is deployed on Vercel.

**Production URL:** https://pixelmart-client-omega.vercel.app/

## 👨‍💻 Developer

**Md Alhaz Uddin**

- GitHub: https://github.com/alhazuddin07

---

⭐ If you find this project interesting, consider giving it a star!
