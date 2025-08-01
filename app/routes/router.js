const userRoute = require('../routers/userRouter')
const productRoute = require('../routers/productRouter')
const appConfigRoute = require('../routers/appConfigRouter');

module.exports = (router, authorize) => {
    userRoute(router, authorize);
    productRoute(router, authorize);
    appConfigRoute(router, authorize)
}