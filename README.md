# MERN E-Commerce Store

A portfolio store built with React, Redux Toolkit, Vite, Express and MongoDB. New accounts use Supabase Auth with email confirmation. Products, orders and store profiles live in MongoDB.

![Arc One headphones](uploads/portfolio-0.jpg)

## Local setup

1. Install Node.js 22.12+ and start a local MongoDB server.
2. Run `npm ci` and `npm ci --prefix frontend`.
3. Copy `.env.example` to `.env`. Set a long random JWT_SECRET, your SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY. Keep the environment file private.
4. Enable email sign-in in Supabase and set the Auth site URL to `http://127.0.0.1:5173/login`.
5. Run `node --env-file=.env seed.mjs` to add eight sample products to local MongoDB. Running it again skips existing matching products.
6. Run `npm run dev` and open [the shop](http://127.0.0.1:5173/shop).

This is a local demonstration. PayPal requires separate sandbox configuration. Sample products have fictional prices and AI-generated photos.

## Credits

Adapted from [HuXn WebDev’s MERN e-commerce tutorial](https://www.youtube.com/watch?v=PRpTY5LS95M). This version adds Supabase sign-up and login, an email confirmation flow and a reproducible sample catalog.
