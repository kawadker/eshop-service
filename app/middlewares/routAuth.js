
const decodeJwt = require('../services/jwtDecoder');
const _ = require('lodash');
const { StatusCodes } = require('http-status-codes');
const urlRca = require('../utilServices/urlAuthRca')

const authMiddleWare = {};

authMiddleWare.routAuth = async (req, res, next) => {
    try {
        let reqUrl = req['route']['path']
        let { authorization } = req['headers'];
        let userObj = await decodeJwt.decodeToken(authorization);
        if (!userObj || _.isEmpty(userObj) || !userObj['success']) {
            return res.status(StatusCodes.UNAUTHORIZED).json({ success: false, message: userObj['msg'] }).end();
        }
        let getUrlAccess = urlRca.urlRca[reqUrl]
        let userRole = userObj['data']['userData']['role']
        if (!userRole || !getUrlAccess || !getUrlAccess.includes(userRole)) {
           return res.status(StatusCodes.UNAUTHORIZED).json({ success: false, message: 'User does not have permission to access this API' }).end();
        }
        req['headers']['userObj'] = userObj['data'];
        next();
        return
    } catch (error) {
        console.log('Error routAuth middleware', error)
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ success: false, message: 'Internal server err' }).end();
    }
};

authMiddleWare.authUser = async (req, res, next) => {
    let { authorization } = req['headers'];
    if (!authorization || _.isUndefined(authorization)) {
        res.status(StatusCodes.UNAUTHORIZED).json({ success: false, message: 'Unauthorized' }).end();
        return;
    }
    next();
    return;
};

authMiddleWare.authResetPwd = async (req, res, next) => {
    let token = req['query']['token'] || req['headers']['authorization'];
    if (!token || _.isUndefined(token)) {
        res.status(StatusCodes.UNAUTHORIZED).json({ success: false, message: 'Unauthorized' }).end();
        return;
    }
    let isTokenVAl = await decodeJwt.verifyToken(token);
    if (!isTokenVAl || _.isUndefined(isTokenVAl) || !isTokenVAl['success'] || !isTokenVAl['data']) {
        res.status(StatusCodes.UNAUTHORIZED).json({ success: false, message: 'Invalid/Expired Token ' }).end();
        return;
    }
    req['headers']['userObj'] = isTokenVAl['data']['userData'];
    next();
    return;
};

module.exports = authMiddleWare;