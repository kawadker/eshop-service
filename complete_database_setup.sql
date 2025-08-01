-- ===================================================
-- COMPLETE DATABASE SETUP FOR AWS E-SHOP APPLICATION
-- ===================================================
-- This file contains all table definitions and initial data
-- Creation Date: August 1, 2025
-- ===================================================

-- Drop existing tables (if they exist) in reverse dependency order
DROP TABLE IF EXISTS public.cart CASCADE;
DROP TABLE IF EXISTS public.orders CASCADE;
DROP TABLE IF EXISTS public.order_state CASCADE;
DROP TABLE IF EXISTS public.product CASCADE;
DROP TABLE IF EXISTS public.categories CASCADE;
DROP TABLE IF EXISTS public.app_config CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;
DROP TABLE IF EXISTS public.role_master CASCADE;

-- ===================================================
-- TABLE CREATION SECTION
-- ===================================================

-- Create role_master table
CREATE TABLE public.role_master (
	id serial NOT NULL,
	user_role int4 NOT NULL DEFAULT 1,
	description text NOT NULL,
	urls _text NULL,
	created_at timestamp NOT NULL DEFAULT now(),
	CONSTRAINT role_master_pkey PRIMARY KEY (id),
	CONSTRAINT uniq_users_role UNIQUE (user_role)
);

-- Create users table
CREATE TABLE public.users (
	user_id serial NOT NULL,
	first_name text NOT NULL,
	last_name text NULL,
	mobile int8 NULL,
	"password" text NOT NULL,
	email text NOT NULL,
	created_at timestamp NOT NULL DEFAULT now(),
	updated_at timestamp NOT NULL DEFAULT now(),
	last_login timestamp NULL DEFAULT now(),
	"role" int4 NULL DEFAULT 3,
	disabled bool NOT NULL DEFAULT false,
	org_id int4 NOT NULL DEFAULT 1,
	CONSTRAINT users_email_key UNIQUE (email),
	CONSTRAINT users_pkey PRIMARY KEY (user_id),
	CONSTRAINT uni_user_id UNIQUE (user_id),
	CONSTRAINT fk_role_id FOREIGN KEY ("role") REFERENCES public.role_master(user_role)
);

-- Create categories table
CREATE TABLE public.categories (
	id serial NOT NULL UNIQUE,
	org_id int4 NOT NULL,
	name text NOT NULL,
	created_at timestamp NOT NULL DEFAULT now(),
	updated_at timestamp NOT NULL DEFAULT now(),
	CONSTRAINT categories_pkey PRIMARY KEY (id)
);

-- Create product table
CREATE TABLE public.product (
	id serial NOT NULL,
	"name" text NOT NULL,
	price json NULL,
	product_group int4 NOT NULL,
	images _text NOT NULL,
	product_category int4 NULL,
	total_quantity int4 NOT NULL,
	description _text NULL,
	product_details json NULL,
	created_at timestamp NOT NULL DEFAULT now(),
	updated_at timestamp NOT NULL DEFAULT now(),
	created_by int4 NULL,
	is_deleted boolean DEFAULT false,
	CONSTRAINT product_pkey PRIMARY KEY (id),
	CONSTRAINT uni_product_id UNIQUE (id),
	CONSTRAINT fk_category_key FOREIGN KEY ("product_category") REFERENCES public.categories(id)
);

-- Create app_config table
CREATE TABLE public.app_config (
	id serial NOT NULL,
	org_id int4 NOT NULL,
	user_role int4 NOT NULL,
	feature_key text NOT NULL,
	menu_config _json NOT NULL,
	created_at timestamp NOT NULL DEFAULT now(),
	updated_at timestamp NOT NULL DEFAULT now(),
	CONSTRAINT app_config_pkey PRIMARY KEY (id),
	CONSTRAINT user_role_key UNIQUE (user_role),
	CONSTRAINT fk_user_role FOREIGN KEY ("user_role") REFERENCES public.role_master(user_role)
);

-- Create cart table
CREATE TABLE public.cart (
	id serial4 NOT NULL,
	user_id int8 NOT NULL,
	product_id int8 NOT NULL,
	quantity int8 NULL,
	created_at timestamp NOT NULL DEFAULT now(),
	updated_at timestamp NOT NULL DEFAULT now(),
	CONSTRAINT cart_pkey PRIMARY KEY (id),
	CONSTRAINT fk_product_id FOREIGN KEY ("product_id") REFERENCES public.product(id),
	CONSTRAINT fk_user_id FOREIGN KEY ("user_id") REFERENCES public.users(user_id)
);

-- Create orders table
CREATE TABLE public.orders (
	id serial4 NOT NULL,
	"name" text NOT NULL,
	product_id int8 NOT NULL,
	quantity int4 NOT NULL DEFAULT 1,
	status text,
	price int8 NULL,
	"image" text NOT NULL,
	created_at timestamp NOT NULL DEFAULT now(),
	updated_at timestamp NOT NULL DEFAULT now(),
	user_id int4 NULL,
	delivery_add json,
	payment_method json,
	delivery_date timestamp default now(),
	CONSTRAINT orders_pkey PRIMARY KEY (id),
	CONSTRAINT uni_order_id UNIQUE (id)
);

-- Create order_state table
CREATE TABLE public.order_state (
	id serial NOT NULL,
	org_id int8 NOT NULL,
	order_stage int8 NOT NULL default 1,
	feature_key text NOT NULL,
	name text NOT NULL,
	"group" text,
	created_at timestamp NOT NULL DEFAULT now(),
	updated_at timestamp NOT NULL DEFAULT now(),
	CONSTRAINT order_state_pkey PRIMARY KEY (id),
	CONSTRAINT "order_state_stage_unique" UNIQUE (order_stage)
);

-- ===================================================
-- INITIAL DATA INSERTION SECTION
-- ===================================================

-- Insert role_master data
INSERT INTO public.role_master (user_role, description, urls, created_at) VALUES
(1, 'Super Admin', '{"admin","users","products","orders","settings"}', now()),
(2, 'Admin', '{"users","products","orders"}', now()),
(3, 'Customer', '{"profile","orders","cart"}', now()),
(4, 'Manager', '{"products","orders","reports"}', now());

-- Insert default users
INSERT INTO public.users (first_name, last_name, mobile, "password", email, "role", disabled, org_id, created_at, updated_at) VALUES
('Super', 'Admin', 9999999999, '$2b$10$encrypted_password_hash', 'admin@eshop.com', 1, false, 1, now(), now()),
('Store', 'Manager', 9999999998, '$2b$10$encrypted_password_hash', 'manager@eshop.com', 4, false, 1, now(), now()),
('John', 'Doe', 9876543210, '$2b$10$encrypted_password_hash', 'john.doe@example.com', 3, false, 1, now(), now()),
('Jane', 'Smith', 9876543211, '$2b$10$encrypted_password_hash', 'jane.smith@example.com', 3, false, 1, now(), now());

-- Insert categories data
INSERT INTO public.categories (org_id, "name", created_at, updated_at) VALUES
(1, 'ADHESIVES, NAILS, SCREWS & NUT BOLT', now(), now()),
(1, 'BATHROOM ACCESSORIES & CURTAIN BRACKETS', now(), now()),
(1, 'DECORATIVE LAMINATES & PRODUCTS', now(), now()),
(1, 'WOODEN & DECORATIVE REEP MOULDINGS', now(), now()),
(1, 'DOOR FITTINGS', now(), now()),
(1, 'GLASS & HARDWARE FITTINGS, LOCKS, LOCKERS', now(), now()),
(1, 'HANDLES & KNOBS', now(), now()),
(1, 'KITCHEN ACCESSORIES', now(), now()),
(1, 'PLYWOOD, FLUSHDOOR, MDF, WPC, FLEXIBLE PLY', now(), now()),
(1, 'VENEERS & HIGHLIGHTERS', now(), now()),
(1, 'ELECTRONICS', now(), now()),
(1, 'MOBILE PHONES', now(), now());

-- Insert order_state data
INSERT INTO public.order_state (org_id, order_stage, feature_key, "name", "group", created_at, updated_at) VALUES
(1, 1, 'order_list', 'Ordered', 'processing', now(), now()),
(1, 2, 'order_list', 'Order received', 'processing', now(), now()),
(1, 15, 'order_list', 'Order Accepted', 'processing', now(), now()),
(1, 3, 'order_list', 'Order shipped', 'shipped', now(), now()),
(1, 4, 'order_list', 'On the way', 'shipped', now(), now()),
(1, 10, 'order_list', 'Order delivered', 'delivered', now(), now()),
(1, 11, 'order_list', 'Package received', 'delivered', now(), now()),
(1, 5, 'order_list', 'Delivery attempt failed', 'issues', now(), now()),
(1, 6, 'order_list', 'Return to warehouse', 'issues', now(), now()),
(1, 7, 'order_list', 'Cancel By User', 'cancelled', now(), now()),
(1, 13, 'order_list', 'Cancel By System', 'cancelled', now(), now()),
(1, 14, 'order_list', 'Out Of Inventory', 'cancelled', now(), now()),
(1, 8, 'order_list', 'Return', 'returns', now(), now()),
(1, 9, 'order_list', 'Replacement', 'returns', now(), now()),
(1, 12, 'order_list', 'Refund', 'returns', now(), now());

-- Insert sample products
INSERT INTO public.product (name, price, product_group, images, product_category, total_quantity, description, product_details, created_by, is_deleted, created_at, updated_at) VALUES
('Premium Wood Screws Set', '{"price": 25.99, "mrp": 35.99}', 1, '{"product_image_1.jpg", "product_image_2.jpg"}', 1, 100, '{"High-quality wood screws for construction", "Rust-resistant coating", "Various sizes included"}', '{"material": "Steel", "coating": "Zinc", "package_count": 50}', 1, false, now(), now()),
('Modern Door Handle Set', '{"price": 45.99, "mrp": 65.99}', 2, '{"handle_image_1.jpg", "handle_image_2.jpg"}', 7, 50, '{"Contemporary design door handle", "Durable construction", "Easy installation"}', '{"material": "Stainless Steel", "finish": "Brushed", "type": "Lever Handle"}', 1, false, now(), now()),
('Kitchen Cabinet Organizer', '{"price": 89.99, "mrp": 120.99}', 3, '{"organizer_1.jpg", "organizer_2.jpg"}', 8, 25, '{"Space-saving kitchen organizer", "Adjustable shelves", "Easy to clean"}', '{"material": "Plastic", "dimensions": "30x20x15 cm", "color": "White"}', 1, false, now(), now()),
('Smartphone Galaxy X1', '{"price": 699.99, "mrp": 799.99}', 4, '{"phone_1.jpg", "phone_2.jpg", "phone_3.jpg"}', 12, 15, '{"Latest smartphone with advanced features", "High-resolution camera", "Long battery life"}', '{"storage": "128GB", "ram": "8GB", "camera": "108MP", "battery": "4500mAh"}', 1, false, now(), now());

-- Insert app_config data for different user roles
INSERT INTO public.app_config (org_id, user_role, feature_key, menu_config, created_at, updated_at) VALUES
(1, 1, 'menu_item', '{"{\"name\":\"Admin\",\"link\":\"users\",\"icon\":\"admin_panel_settings\",\"type\":\"menu\",\"menuItem\":[{\"name\":\"Users\",\"link\":\"admin/users\",\"icon\":\"groups\"},{\"name\":\"Product\",\"link\":\"admin/inventory\",\"icon\":\"inventory\"},{\"name\":\"Add Product\",\"link\":\"admin/add/product\",\"icon\":\"add_box\"},{\"name\":\"Orders\",\"link\":\"admin/orders\",\"icon\":\"receipt_long\"},{\"name\":\"Categories\",\"link\":\"admin/categories\",\"icon\":\"category\"}]}","{\"name\":\"Profile\",\"link\":\"profile\",\"icon\":\"person\",\"type\":\"menu\",\"menuItem\":[{\"name\":\"profile\",\"link\":\"profile\",\"icon\":\"person\"},{\"name\":\"Settings\",\"link\":\"settings\",\"icon\":\"settings\"},{\"name\":\"Log Out\",\"link\":\"home\",\"icon\":\"power_settings_new\"}]}","{\"name\":\"Dashboard\",\"link\":\"dashboard\",\"icon\":\"dashboard\",\"type\":\"button\"}","{\"name\":\"Reports\",\"link\":\"reports\",\"icon\":\"analytics\",\"type\":\"button\"}"}', now(), now()),
(1, 3, 'menu_item', '{"{\"name\":\"Profile\",\"link\":\"profile\",\"icon\":\"person\",\"type\":\"menu\",\"menuItem\":[{\"name\":\"profile\",\"link\":\"profile\",\"icon\":\"person\"},{\"name\":\"Log Out\",\"link\":\"home\",\"icon\":\"power_settings_new\"}]}","{\"name\":\"Orders\",\"link\":\"order\",\"icon\":\"bookmark_border\",\"type\":\"button\"}","{\"name\":\"Cart\",\"link\":\"cart\",\"icon\":\"shopping_cart\",\"type\":\"button\"}","{\"name\":\"Contact Us\",\"link\":\"about\",\"icon\":\"support_agent\",\"type\":\"button\"}"}', now(), now()),
(1, 4, 'menu_item', '{"{\"name\":\"Management\",\"link\":\"manage\",\"icon\":\"manage_accounts\",\"type\":\"menu\",\"menuItem\":[{\"name\":\"Products\",\"link\":\"manage/products\",\"icon\":\"inventory\"},{\"name\":\"Orders\",\"link\":\"manage/orders\",\"icon\":\"receipt_long\"},{\"name\":\"Reports\",\"link\":\"manage/reports\",\"icon\":\"analytics\"}]}","{\"name\":\"Profile\",\"link\":\"profile\",\"icon\":\"person\",\"type\":\"menu\",\"menuItem\":[{\"name\":\"profile\",\"link\":\"profile\",\"icon\":\"person\"},{\"name\":\"Log Out\",\"link\":\"home\",\"icon\":\"power_settings_new\"}]}"}', now(), now());

-- Insert sample cart items
INSERT INTO public.cart (user_id, product_id, quantity, created_at, updated_at) VALUES
(3, 1, 2, now(), now()),
(3, 2, 1, now(), now()),
(4, 3, 1, now(), now()),
(4, 4, 1, now(), now());

-- Insert sample orders
INSERT INTO public.orders (name, product_id, quantity, status, price, image, user_id, delivery_add, payment_method, delivery_date, created_at, updated_at) VALUES
('Premium Wood Screws Set', 1, 2, '10', 2599, 'product_image_1.jpg', 3, '{"address": "123 Main St", "city": "New York", "state": "NY", "zip": "10001", "country": "USA"}', '{"method": "Credit Card", "last_four": "1234"}', now() + interval '3 days', now(), now()),
('Modern Door Handle Set', 2, 1, '3', 4599, 'handle_image_1.jpg', 4, '{"address": "456 Oak Ave", "city": "Los Angeles", "state": "CA", "zip": "90210", "country": "USA"}', '{"method": "PayPal", "transaction_id": "PAY123456"}', now() + interval '2 days', now(), now());

-- ===================================================
-- CREATE INDEXES FOR BETTER PERFORMANCE
-- ===================================================

-- Indexes for users table
CREATE INDEX idx_users_email ON public.users(email);
CREATE INDEX idx_users_role ON public.users("role");
CREATE INDEX idx_users_org_id ON public.users(org_id);

-- Indexes for products table
CREATE INDEX idx_product_category ON public.product(product_category);
CREATE INDEX idx_product_created_by ON public.product(created_by);
CREATE INDEX idx_product_is_deleted ON public.product(is_deleted);

-- Indexes for orders table
CREATE INDEX idx_orders_user_id ON public.orders(user_id);
CREATE INDEX idx_orders_product_id ON public.orders(product_id);
CREATE INDEX idx_orders_status ON public.orders(status);
CREATE INDEX idx_orders_created_at ON public.orders(created_at);

-- Indexes for cart table
CREATE INDEX idx_cart_user_id ON public.cart(user_id);
CREATE INDEX idx_cart_product_id ON public.cart(product_id);

-- Indexes for app_config table
CREATE INDEX idx_app_config_user_role ON public.app_config(user_role);
CREATE INDEX idx_app_config_org_id ON public.app_config(org_id);

-- ===================================================
-- GRANT PERMISSIONS (Optional - adjust as needed)
-- ===================================================

-- Grant permissions to application user (uncomment and modify as needed)
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO your_app_user;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO your_app_user;

-- ===================================================
-- VERIFICATION QUERIES
-- ===================================================

-- Uncomment these to verify the setup
-- SELECT 'role_master' as table_name, count(*) as record_count FROM public.role_master
-- UNION ALL
-- SELECT 'users', count(*) FROM public.users
-- UNION ALL
-- SELECT 'categories', count(*) FROM public.categories
-- UNION ALL
-- SELECT 'product', count(*) FROM public.product
-- UNION ALL
-- SELECT 'app_config', count(*) FROM public.app_config
-- UNION ALL
-- SELECT 'cart', count(*) FROM public.cart
-- UNION ALL
-- SELECT 'orders', count(*) FROM public.orders
-- UNION ALL
-- SELECT 'order_state', count(*) FROM public.order_state;

-- ===================================================
-- SETUP COMPLETE
-- ===================================================
-- This script creates all necessary tables and populates them with initial data
-- for the AWS E-Shop application. Make sure to:
-- 1. Update password hashes with actual encrypted passwords
-- 2. Adjust org_id values according to your organization structure
-- 3. Modify user roles and permissions as needed
-- 4. Add more sample data as required
-- ===================================================
