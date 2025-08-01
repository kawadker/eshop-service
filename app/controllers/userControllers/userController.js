const _ = require('lodash');
const moment = require('moment');
const inputValiator = require('../../services/inputValidatorService');
const dbOperation = require('../../database/dbOperation');
const hashPassword = require('../../services/passwordDecript');
const jwt = require('jsonwebtoken');
const tokenOp = require('../../services/jwtDecoder');
const users = {};

users.register = async (req, res, next) => {
    let { body } = req;
    if (_.isEmpty(body)) {
        return res.status(400).json({ success: false, message: 'Missing required field' }).end();
    }
    let isValidBody = await inputValiator.inputValiator(body, "createUser");
    if (isValidBody && !isValidBody['success']) {
        return res.status(400).json({ success: false, message: isValidBody['msg'] }).end();
    }
    body['password'] = await hashPassword.hashPassword(body);
    let result = await dbOperation.insertData(body);
    return res.status(200).json(result).end();
};

users.login = async (req, res, next) => {
    console.log("login called",req.body);
    
    let { body } = req;
    if (_.isEmpty(body)) {
        return res.status(400).json({ success: false, message: 'Missing required field' }).end();
    }
    try {
        let isValidBody = await inputValiator.inputValiator(body, "getUser");
        if (isValidBody && !isValidBody['success']) {
            return res.status(400).json({ success: false, message: isValidBody['msg'] }).end();
        }
        let result = await dbOperation.getUser(body);
        if (!result || !result['success']) {
            return res.status(result['statusCode']).json({ success: result['success'], message: result['message'] }).end();
        };
        let update_last_login = await dbOperation.UpdateLastLogin(body);
        let access_token = await tokenOp.generateToken(result['data'])
        return res.status(200).json({ success: true, data: { token: `Bearer ${access_token}` } }).end();
    } catch (error) {
        console.log("error", error);
        return res.status(500).json({ success: false, message: `Internal server Error` }).end();
    }
};

users.update = async (req, res, next) => {
    let { body } = req
    let whereObj = body && body['user_id'] ? { user_id: body['user_id'] } : { email: body['email'] }
    let isValidBody = await inputValiator.inputValiator(body, whereObj);
    if (isValidBody && !isValidBody['success']) {
        return res.status(400).json({ success: false, message: isValidBody['msg'] }).end();
    }
    try {
        let updateUser = await dbOperation.updateUser(body, whereObj);
        if (!updateUser || !updateUser['success']) {
            return res.status(updateUser['statusCode']).json({ success: updateUser['success'], data: updateUser['msg'] }).end();
        }
        return res.status(updateUser['statusCode']).json({ success: updateUser['success'], data: updateUser['msg'] }).end();
    } catch (error) {
        console.log("error", error);
        return res.status(500).json({ success: false, message: `Internal server Error` }).end();
    }
};

// users.genrateResetPwdUrl
users.initiateResetPwd = async (req, res, next) => {
    let { body } = req;
    if (body && body['password']) {
        delete body['password']
    }
    let isValidBody = await inputValiator.inputValiator(body, body);
    if (isValidBody && !isValidBody['success']) {
        return res.status(400).json({ success: false, message: isValidBody['msg'] }).end();
    }
    let checkForUser = await dbOperation.getUsers(body)
    if (!checkForUser || !checkForUser['success']) {
        return res.status(400).json({ success: false, message: checkForUser['msg'] }).end();
    }
    let resetObj = {
        created_at: moment().format(),
        expire_at: moment().add(.16667, 'hour').format(),
        email: body['email']
    }
    let tempAccess_token = await tokenOp.restPasswordToken(resetObj)
    let resetPwdUrl = `${process.env.PASSWORD_RESET_URL}?token=${tempAccess_token}`
    return res.status(200).json({ success: true, data: resetPwdUrl }).end();

};

users.resetPwd = async (req, res, next) => {
    let { query } = req;
    let isValidBody = await inputValiator.inputValiator(query, query);
    if (isValidBody && !isValidBody['success']) {
        return res.status(400).json({ success: false, message: isValidBody['msg'] }).end();
    }
    return res.status(200).send(`
    <!DOCTYPE html>
    <html lang="en-US">
        <body>
            <div>password</div>
        </body>
    </html>

    `).end();
};

users.changePassword = async (req, res, next) => {
    let { body, headers } = req;
    let { email } = headers['userObj']
    let { password } = body;
    let isValidBody = await inputValiator.inputValiator(body, { email });
    if (isValidBody && !isValidBody['success']) {
        return res.status(400).json({ success: false, message: isValidBody['msg'] }).end();
    }
    let updateUser = await dbOperation.updateUser({ password }, { email })
    if (updateUser && !updateUser['success']) {
        return res.status(updateUser['statusCode']).json({ success: updateUser['success'], message: updateUser['msg'] }).end();
    }
    return res.status(updateUser['statusCode']).json({ success: updateUser['success'], message: `Password changed successfully` }).end();
};

users.getAllUser = async (req, res, next) => {
    let { query, headers } = req;
    let { role, org_id } = headers['userObj']['userData']
    let whereObj = { ...query, ...{ role }, ...{ org_id } }
    try {
        let users = await dbOperation.getAllUsers(whereObj);
        // let users = await dbOperation.getUsers(query);
        return res.status(200).json({ success: true, data: { data: users['data'], count: users['count'] } }).end();
    } catch (error) {
        console.log("error", error);
        return res.status(500).json({ success: false, message: `Internal server Error` }).end();
    }
};

users.deleteUser = async (req, res, next) => {
    let { headers, params } = req;
    let user_id = JSON.parse(params['user_id']);
    let { org_id } = headers['userObj']['userData']
    try {
        let getCartDetail = await dbOperation.deleteUser({ user_id, org_id });
        if (!getCartDetail || !getCartDetail['success']) {
            return res.status(getCartDetail['statusCode']).json({ success: getCartDetail['success'], data: getCartDetail['msg'] }).end();
        }
        return res.status(getCartDetail['statusCode']).json({ success: getCartDetail['success'], data: getCartDetail['msg'] }).end();
    } catch (error) {
        console.log("error", error);
        return res.status(500).json({ success: false, message: `Internal server Error` }).end();
    };
};

users.getUser = async (req, res, next) => {
    let { query } = req;
    try {
        let users = await dbOperation.getUsers(query);
        return res.status(200).json({ success: true, data: users['data'] }).end();
    } catch (error) {
        console.log("error", error);
        return res.status(500).json({ success: false, message: `Internal server Error` }).end();
    }
};

users.getUserRole = async (req, res, next) => {
    let { body, headers } = req;
    let userData = headers['userObj']['userData'];
    try {
        let configData = await dbOperation.getUserRoleConfigue();
        return res.status(200).json({ success: true, data: configData['data'] }).end();
    } catch (error) {
        console.log(error)
        return res.status(500).json({ success: false, message: `Internal server Error` }).end();
    }
};
module.exports = users;