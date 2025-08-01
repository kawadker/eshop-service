const productRoute = require('../controllers/productConrollers/productController');

module.exports = (router, authorize) => {
    router.get('/product/getproduct', productRoute.getProduct);
    router.get('/product/getcategory', productRoute.getCategoriesList);
    router.post('/product/addproduct', [authorize.authUser, authorize.routAuth], productRoute.addProduct);
    router.post('/product/update', [authorize.authUser, authorize.routAuth], productRoute.updateProduct);
    // router.delete('/product/delete/product/:id', [authorize.authUser, authorize.routAuth], productRoute.deleteProduct);
    router.post('/product/addbulkproduct', [authorize.authUser, authorize.routAuth], productRoute.addBulkProduct);
    router.post('/product/upload/images', [authorize.authUser, authorize.routAuth], productRoute.uploadFiles);
    router.post('/product/add/cart', [authorize.authUser, authorize.routAuth], productRoute.addToCart);
    router.get('/product/get/cart', [authorize.authUser, authorize.routAuth], productRoute.getCartData);
    router.get('/product/get/cartcount', [authorize.authUser, authorize.routAuth], productRoute.getCartCount);
    router.post('/product/get/cartbyid', productRoute.getProductByProductId);
    router.delete('/product/cart/delete/:id', [authorize.authUser, authorize.routAuth], productRoute.deleteCartItem);//deleteCartItem
    router.get('/product/get/orders', [authorize.authUser, authorize.routAuth], productRoute.getOrders);//
    router.get('/product/get/order/count', [authorize.authUser, authorize.routAuth], productRoute.getOrderCount);//getOrderCount
    router.post('/product/add/order', [authorize.authUser, authorize.routAuth], productRoute.addOrder);
    router.post('/product/add/bulk/order', [authorize.authUser, authorize.routAuth], productRoute.addBulkOrders);
}