INDIA DIGITAL HUB — WEBSITE + ADMIN PANEL
========================================

This ZIP contains the public storefront, shopping cart, WhatsApp order request, Supabase-powered admin dashboard, database setup SQL and deployment instructions.

FILES
-----
index.html             Public home page and product store
style.css              Responsive dark/purple styling
script.js              Product display, search, filters, cart and order request
admin.html             Admin login and dashboard
admin.js               Admin authentication and product/order management
supabase-config.js     Supabase Project URL and anon/public key settings
supabase-setup.sql     Database tables and Row Level Security policies

IMPORTANT: ADMIN PANEL UI IS INCLUDED, BUT LOGIN WILL WORK ONLY AFTER SUPABASE IS CONFIGURED.
-----------------------------------------------------------------------------------------
1. Open https://supabase.com/dashboard and create a project (or open your existing project).
2. In Project Settings > API, copy the Project URL and anon/public key (or publishable key if supported by your project).
3. Open supabase-config.js and replace YOUR_SUPABASE_PROJECT_URL and YOUR_SUPABASE_ANON_KEY. Never use the service_role / secret key in frontend files.
4. In Supabase Authentication > Providers, enable Email authentication.
5. In Authentication > Users, create the admin user with the email and password you want to use.
6. Open SQL Editor, paste all contents of supabase-setup.sql and run it.
7. Copy the admin user's UUID from Authentication > Users. In SQL Editor, run this statement after replacing the placeholder:
   insert into public.admin_users (user_id) values ('YOUR-AUTH-USER-UUID');
8. Deploy the website. Open https://YOUR-DOMAIN/admin.html and sign in with that Supabase email/password.

ADMIN FEATURES
--------------
- Add, edit and delete products.
- View customer order requests.
- Update order status (New, Paid, Delivered, Cancelled).
- Public storefront displays active products from Supabase.

STORE CONTACT SETTINGS
----------------------
Open script.js and update STORE_CONFIG near the top:
- whatsappNumber: country code + number, digits only (example format: 919876543210).
- telegramUrl: your actual Telegram channel or support link.
Do not leave the sample placeholders if you want customers to contact you.

PRODUCTS AND ORDERS
------------------
The storefront includes sample preview products until your Supabase catalogue has active products. Add your real products from Admin Dashboard; the live database products will then display on the storefront. Checkout creates an order request and opens WhatsApp. It does not collect payment or automatically deliver files. Confirm payment yourself and deliver the purchased file securely.

VERCEL DEPLOYMENT
-----------------
1. Extract this ZIP.
2. Upload all files in this folder to the root of a GitHub repository.
3. Sign in at https://vercel.com/ and import that repository.
4. Framework Preset: Other. Leave Build Command blank; Output Directory: .
5. Deploy. Your store will be at the Vercel URL; admin login is at /admin.html.

SECURITY
--------
- Never put Supabase service_role or secret keys in browser code.
- Keep Row Level Security enabled and do not remove the policies in the SQL file.
- Only the user UUID added to admin_users can use the admin dashboard.
- Use a strong, unique admin password and enable MFA where available.
- Only sell original or properly licensed digital files. Add clear delivery, refund, privacy and product-license policies before accepting real orders.

