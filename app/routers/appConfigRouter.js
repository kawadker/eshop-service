const appCofigRoute = require('../controllers/appConfig/appConfigData')

module.exports = (router, authorize) => {
    router.post('/cofiguration/addconfig', [authorize.authUser, authorize.routAuth], appCofigRoute.addMenuConfiguration);
    router.get('/cofiguration/getconfig', [authorize.authUser, authorize.routAuth], appCofigRoute.getMenuConfiguration);
    router.get('/cofiguration/getallconfig', [authorize.authUser, authorize.routAuth], appCofigRoute.getAllMenuConfiguration);
    router.put('/cofiguration/updateconfig', [authorize.authUser, authorize.routAuth], appCofigRoute.updateConfige);
    router.get('/cofiguration/get/orderconfig', [authorize.authUser, authorize.routAuth], appCofigRoute.getOrderConfig);
    router.post('/cofiguration/add/orderconfig', [authorize.authUser, authorize.routAuth], appCofigRoute.addOrderConfig);
    router.delete('/cofiguration/delete/orderconfig/:id', [authorize.authUser, authorize.routAuth], appCofigRoute.deleteOrderConfig);
}