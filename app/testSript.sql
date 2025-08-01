INSERT INTO public.product
(name,product_group, price, images, product_category, total_quantity, description, product_details, created_at, updated_at)
VALUES('Oppo F21s Pro 5G (Dawnlight Gold, 8GB RAM, 128 Storage) with No Cost EMI/Additional Exchange Offers',0, '{"price":100.00,"mrp":150.00}', '{"https://m.media-amazon.com/images/I/3139r-fiMKL._AC_SR400,600_.jpg","https://m.media-amazon.com/images/I/3139r-fiMKL._AC_SR400,600_.jpg"}', 'mobile', 0, '{"description_1","description_2"}', '{"name":"mobile"}', now(), now());

INSERT INTO public.product 
( name,price,product_group,images,product_category,total_quantity,description,product_details,created_at,updated_at,created_by ) 
VALUES 
("Oppo F21s Pro 5G (Dawnlight Gold, 8GB RAM, 128 Storage) with No Cost EMI/Additional Exchange Offers",{"price":100,"mrp":150},0,["https://m.media-amazon.com/images/I/3139r-fiMKL._AC_SR400,600_.jpg","https://m.media-amazon.com/images/I/3139r-fiMKL._AC_SR400,600_.jpg"],"mobile",0,["description_1","description_2"],{"name":"mobile"},"2023-01-29T08:13:36.446Z","2023-01-29T08:13:36.446Z",1),
("Oppo F21s Pro 5G (Dawnlight Gold, 8GB RAM, 128 Storage) with No Cost EMI/Additional Exchange Offers",{"price":100,"mrp":150},0,["https://m.media-amazon.com/images/I/3139r-fiMKL._AC_SR400,600_.jpg","https://m.media-amazon.com/images/I/3139r-fiMKL._AC_SR400,600_.jpg"],"mobile",0,["description_1","description_2"],{"name":"mobile"},"2023-01-29T08:13:36.446Z","2023-01-29T08:13:36.446Z",1)

SELECT *
  FROM information_schema.columns
 WHERE table_schema = 'public'
   AND table_name   = 'product';

