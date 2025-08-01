const userRoute = require('../controllers/userControllers/userController')

module.exports = (router, authorize) => {
    router.post('/user/register', userRoute.register);
    router.post('/user/login', userRoute.login);
    router.post('/user/update', [authorize.authUser, authorize.routAuth], userRoute.update);
    router.delete('/user/delete/:user_id', [authorize.authUser, authorize.routAuth], userRoute.deleteUser);
    router.get('/user/getall', [authorize.authUser, authorize.routAuth], userRoute.getAllUser);
    router.get('/user/getuser', [authorize.authUser, authorize.routAuth], userRoute.getUser);
    router.post('/user/genrate/reset/password-url', userRoute.initiateResetPwd);
    router.get('/user/reset/reset-password', [authorize.authResetPwd], userRoute.resetPwd);
    router.post('/user/reset/change-password', [authorize.authResetPwd], userRoute.changePassword);
    router.get('/user/get/userrole', [authorize.authUser, authorize.routAuth], userRoute.getUserRole);//getUserRole
}