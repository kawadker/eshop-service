
INSERT INTO public.categories
(org_id, "name")
VALUES
(0, 'ADHESIVES, NAILS, SCREWS & NUT BOLT'),
(0, 'BATHROOM ACCESSORIES & CURTAIN BRACKETS'),
(0, 'DECORATIVE LAMINATES & PRODUCTS'),
(0, 'WOODEN & DECORATIVE REEP MOULDINGS'),
(0, 'DOOR FITTINGS'),
(0, 'GLASS & HARDWARE FITTINGS, LOCKS, LOCKERS'),
(0, 'HANDLES & KNOBS'),
(0, 'KITCHEN ACCESSORIES'),
(0, 'PLYWOOD, FLUSHDOOR, MDF, WPC, FLEXIBLE PLY'),
(0, 'VENEERS & HIGHLIGHTERS');


INSERT INTO public.order_state
(org_id, order_stage, feature_key, "name", created_at, updated_at)
VALUES
(0, 1, 'order_list', 'Ordered', now(), now()),
(0, 2, 'order_list', 'Ordere received', now(), now()),
(0, 3, 'order_list', 'Order shipped', now(), now()),
(0, 4, 'order_list', 'On the way ', now(), now()),
(0, 5, 'order_list', 'Delivery attempt failed', now(), now()),
(0, 6, 'order_list', 'Return to warehouse', now(), now()),
(0, 7, 'order_list', 'Cancle By User', now(), now()),
(0, 8, 'order_list', 'Return', now(), now()),
(0, 9, 'order_list', 'Replacement', now(), now()),
(0, 10, 'order_list', 'Order delivered', now(), now()),
(0, 11, 'order_list', 'Package received', now(), now()),
(0, 12, 'order_list', 'Refund', now(), now()),
(0, 13, 'order_list', 'Cancel By System', now(), now()),
(0, 14, 'order_list', 'Out Of Inventory', now(), now()),
(0, 15, 'order_list', 'Order Accepted', now(), now());
