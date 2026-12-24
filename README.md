# KrishiHaat

## Purpose

KrishiHaat is a full-stack, role-based Farm-to-Home Harvest Pre-Order Platform. Verified farmer groups sell an upcoming harvest directly to city buyers before it is picked. Buyers pre-order by the kg and pay online, so farmers know the demand early and buyers get fresh, traceable produce at a fair price.

## Live URL

https://krishihaat-nasir.vercel.app/

## GitHub Repository (Client)

https://github.com/nasir-sarkar/krishihaat-client

## Login Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@krishihaat.com | Krishi123 |
| Operator (verified) | karim@krishihaat.com | Krishi123 |
| User | nasir@krishihaat.com | Krishi123 |

## Key Features

- Three roles (Buyer, Operator, Admin) with protected dashboards
- Email/password and Google login with BetterAuth, plus JWT role-based API protection
- Admin crop management, operator verification, user management, batch monitoring, transactions and analytics
- Harvest batch creation and status management (Open, Dispatched, Delivered, Cancelled)
- Pre-order by kg with SSLCommerz (sandbox) payment and server-side validation
- Server-side search, filter, sort and pagination on harvest batches
- Atomic stock update to prevent overselling
- Ratings and reviews, invoice PDF download, and dark/light mode

### AI Feature: Harvest Assistant

A Google Gemini powered chatbot for buyers. It answers questions about harvests and produce, and recommends open batches using real data from the database.

## NPM Packages Used

### Client

- next
- react
- react-dom
- better-auth
- @better-auth/mongo-adapter
- mongodb
- @base-ui/react
- shadcn
- class-variance-authority
- cn
- tw-animate-css
- lucide-react
- react-icons
- motion
- next-themes
- sonner
- recharts
- jspdf
- tailwindcss
- @tailwindcss/postcss
- typescript
- @types/node
- @types/react
- @types/react-dom
- eslint
- eslint-config-next
- prettier
- prettier-plugin-tailwindcss

### Server

- express
- mongoose
- cors
- dotenv
- jose
- better-auth
- @google/genai
