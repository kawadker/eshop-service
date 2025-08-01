const _ = require('lodash');
const moment = require('moment');
const inputValiator = require('../../services/inputValidatorService');
const configDBConn = require('../../database/configDBOpration');
const tokenOp = require('../../services/jwtDecoder')
const appCofig = {};

appCofig.addMenuConfiguration = async (req, res, next) => {
    let { body } = req;
    try {
        let configData = await configDBConn.addNewConfiguration(body);
        return res.status(configData['statusCode']).json({ success: configData['success'], data: configData['data'], msg: configData['message'] }).end();
    } catch (error) {
        console.log("error", error);
        return res.status(configData['statusCode']).json({ success: configData['success'], data: configData['data'], msg: configData['message'] }).end();
    }
};

appCofig.getMenuConfiguration = async (req, res, next) => {
    let { headers, query } = req;
    let userData = headers['userObj']['userData']
    let data = {
        user_role: userData['user_role'],
        org_id: userData['org_id'],
        ...query
    }
    try {
        let configData = await configDBConn.getConfiguration(data);
        return res.status(200).json({ success: true, data: configData['data'] }).end();
    } catch (error) {
        console.log("error", error);
        return res.status(500).json({ success: false, message: `Internal server Error` }).end();
    }
};

appCofig.getAllMenuConfiguration = async (req, res, next) => {
    let { headers, query } = req;
    let userData = headers['userObj']['userData']
    try {
        let configData = await configDBConn.getAllConfiguration(query);
        return res.status(200).json({ success: true, data: configData['data'] }).end();
    } catch (error) {
        console.log("error", error);
        return res.status(500).json({ success: false, message: `Internal server Error` }).end();
    }
};

appCofig.updateConfige = async (req, res, next) => {
    let { body, headers } = req;
    // let userData = headers['userObj']['userData']
    let whereObj = {
        id: body['id']
    }
    delete body['id']
    try {
        let configData = await configDBConn.updateConfiguration(body, whereObj);
        return res.status(200).json({ success: true, data: configData['msg'] }).end();
    } catch (error) {
        console.log("error", error);
        return res.status(500).json({ success: false, message: `Internal server Error` }).end();
    }
};

appCofig.getUserRole = async (req, res, next) => {
    let { body, headers } = req;
    let userData = headers['userObj']['userData'];
    try {
        let configData = await configDBConn.getUserRoleConfigue(body, whereObj);
        return res.status(200).json({ success: true, data: configData['msg'] }).end();
    } catch (error) {
        return res.status(500).json({ success: false, message: `Internal server Error` }).end();
    };
};

appCofig.getOrderConfig = async (req, res, next) => {
    let { body, headers, query } = req;
    try {
        let configData = await configDBConn.orderStageConfigue(query);
        return res.status(200).json({ success: true, data: configData['data'] }).end();
    } catch (error) {
        return res.status(500).json({ success: false, message: `Internal server Error` }).end();
    };
};

//  ADD AND UPDATE API IS TOGETHER TO SIMPLYFY THE CODES ///
appCofig.addOrderConfig = async (req, res, next) => {
    let { body, headers, query } = req;
    let { id } = body;
    try {
        let configData;
        if (id) {
            let whereObj = {
                id: body['id']
            }
            delete body['id']
            configData = await configDBConn.UpdateOrderStageConfigue(body, whereObj);
        } else {
            configData = await configDBConn.addOrderStageConfigue(body);
        }
        let data = configData['data'] ? configData['data'] : configData['message']
        return res.status(configData['statusCode']).json({ success: configData['success'], data }).end();
    } catch (error) {
        console.log("Error in add/update order stage confige", error);
        return res.status(500).json({ success: false, message: `Internal server Error` }).end();
    };
};

//deleteOrderConfig
appCofig.deleteOrderConfig = async (req, res, next) => {
    let { body, headers, query, params } = req;
    try {
        let configData = await configDBConn.deleteDataFromDB({ id: params['id'] });
        return res.status(configData['statusCode']).json({ success: configData['success'], data: configData['message'] }).end();
    } catch (error) {
        return res.status(500).json({ success: false, message: `Internal server Error` }).end();
    };
};


module.exports = appCofig;