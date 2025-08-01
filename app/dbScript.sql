-- public.app_config definition
-- Drop table
-- DROP TABLE public.app_config;
CREATE TABLE public.app_config (
	id serial NOT NULL,
	org_id int4 NOT NULL,
	user_role int4 NOT NULL,
	feature_key text NOT NULL,
	menu_config _json NOT NULL,
	created_at timestamp NOT NULL DEFAULT now(),
	updated_at timestamp NOT NULL DEFAULT now()
);

-- public.product definition
-- Drop table
-- DROP TABLE public.product;
CREATE TABLE public.product (
	id serial NOT NULL,
	"name" text NOT NULL,
	price json NULL,
	product_group int4 NOT NULL,
	images _text NOT NULL,
	product_category text NOT NULL,
	total_quantity int4 NOT NULL,
	description _text NULL,
	product_details json NULL,
	created_at timestamp NOT NULL DEFAULT now(),
	updated_at timestamp NOT NULL DEFAULT now(),
	created_by int4 NULL
);

-- public.role_master definition
-- Drop table
-- DROP TABLE public.role_master;
CREATE TABLE public.role_master (
	id serial NOT NULL,
	user_role int4 NOT NULL DEFAULT 1,
	description text NOT NULL,
	urls _text NULL,
	created_at timestamp NOT NULL DEFAULT now(),
	CONSTRAINT uniq_users_role UNIQUE (user_role)
);

-- public.users definition
-- Drop table
-- DROP TABLE public.users;
CREATE TABLE public.users (
	user_id serial NOT NULL,
	first_name text NOT NULL,
	last_name text NULL,
	mobile int8 NULL,
	"password" text NOT NULL,
	email text NOT NULL,
	created_at timestamp NOT NULL DEFAULT now(),
	last_login timestamp NULL DEFAULT now(),
	"role" int4 NULL DEFAULT 3,
	disabled bool NOT NULL DEFAULT false,
	org_id int4 NOT NULL DEFAULT 1,
	CONSTRAINT users_email_key UNIQUE (email),
	CONSTRAINT users_pkey PRIMARY KEY (user_id)
);
-- public.users foreign keys
ALTER TABLE public.users ADD CONSTRAINT fk_role_id FOREIGN KEY ("role") REFERENCES public.role_master(user_role);

ALTER TABLE public.product ADD column is_deleted boolean DEFAULT false;

CREATE TABLE public.categories (
	id serial NOT NULL UNIQUE,
	org_id int4 NOT NULL,
	name text NOT NULL,
	created_at timestamp NOT NULL DEFAULT now(),
	updated_at timestamp NOT NULL DEFAULT now()
);
ALTER TABLE product drop column product_category;
ALTER TABLE product add COLUMN product_category int4 ;
ALTER TABLE public.product ADD CONSTRAINT fk_category_ley FOREIGN KEY ("product_category") REFERENCES public.categories(id);
ALTER TABLE app_config ADD CONSTRAINT user_role_key UNIQUE (user_role);

CREATE TABLE public.cart (
	id serial4 NOT NULL,
	user_id int8 NOT NULL,
	product_id int8 NOT NULL,
	quantity int8 NULL,
	created_at timestamp NOT NULL DEFAULT now(),
	updated_at timestamp NOT NULL DEFAULT now(),
	CONSTRAINT id PRIMARY KEY (id)
);
-- public.users foreign keys
ALTER TABLE public.cart ADD CONSTRAINT fk_product_id FOREIGN KEY ("product_id") REFERENCES public.product(id);
ALTER TABLE public.cart ADD CONSTRAINT fk_user_id FOREIGN KEY ("user_id") REFERENCES public.users(user_id);
ALTER TABLE public.product  ADD CONSTRAINT uni_product_id UNIQUE (id);
ALTER TABLE public.users ADD CONSTRAINT uni_user_id UNIQUE (user_id);
ALTER TABLE public.app_config ADD CONSTRAINT fk_user_role FOREIGN KEY ("user_role") REFERENCES public.role_master(user_role);
ALTER TABLE public.users ADD COLUMN updated_at timestamp NOT NULL DEFAULT now();

-- Order Table 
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
	created_by int4 NULL,
	CONSTRAINT uni_order_id UNIQUE (id)
);

ALTER TABLE orders 
RENAME COLUMN created_by TO user_id;

ALTER TABLE orders ADD COLUMN delivery_add json;
ALTER TABLE orders ADD COLUMN payment_method json;
ALTER TABLE orders ADD COLUMN delivery_date timestamp default now();

CREATE TABLE public.order_state (
	id serial NOT NULL,
	org_id int8 NOT NULL,
	order_stage int8 NOT NULL default 1,
	feature_key text NOT NULL,
	name text NOT NULL,
	created_at timestamp NOT NULL DEFAULT now(),
	updated_at timestamp NOT NULL DEFAULT now()
);
ALTER TABLE order_state ADD CONSTRAINT "order state" UNIQUE (order_stage);
ALTER TABLE order_state add column "group" text;

