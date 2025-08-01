const db = require('./connection');
const _ = require('lodash');
const queyGenerator = require('./commomQueryGenerator')
const configDBConn = {};

configDBConn.addNewConfiguration = async (data) => {
    let { query, values } = await queyGenerator.insertQuery(data, 'app_config', 'id');
    try {
        let products = await db.query(query, values);
        if (products && products['rowCount'] > 0) {
            return { statusCode: 200, data: products['rows'], success: true }
        } else {
            return { statusCode: 200, data: products['rows'], success: false }
        }
    } catch (error) {
        console.log("error", error);
        if (error && error['code'] == '23505') {
            return { statusCode: 409, success: false, message: error['message'] }
        }
        return { statusCode: 500, success: false, message: error['message'] }
    }
};

configDBConn.getConfiguration = async (data) => {
    let query = `SELECT * FROM PUBLIC.app_config where feature_key = $1 and user_role = $2 and org_id = $3`;
    let values = [data['feature_key'], data['user_role'], data['org_id']]
    try {
        let configData = await db.query(query, values);
        if (configData && configData['rowCount'] > 0) {
            return { "data": configData['rows'][0], success: true }
        } else {
            return { "data": configData['rows'], success: false }
        }
    } catch (error) {
        return { "data": [], success: false, message: error }
    }
};

configDBConn.updateConfiguration = async (data, whereObj) => {
    if (data && data['id']) {
        delete data['id'];
    }
    let { query, values } = await queyGenerator.updateDataQuery(data, whereObj, 'app_config', 'id')
    try {
        let updateStage = await db.query(query, values);
        if (updateStage && updateStage['rowCount'] > 0) {
            return { success: true, statusCode: 200, msg: 'Configuration details updated successfully!' }
        } else if (updateStage && updateStage['rowCount'] == 0) {
            return { success: false, statusCode: 400, msg: `Configuration not found for given id !` }
        }
    } catch (error) {
        console.log(error);
        return { success: false, statusCode: 500, msg: `Internal server Error` }
    };
};

configDBConn.getAllConfiguration = async (data) => {
    let { query, values } = await queyGenerator.selectDataQuery(data, 'app_config')
    try {
        let configData = await db.query(query, values);
        if (configData && configData['rowCount'] > 0) {
            return { data: configData['rows'], success: true }
        } else {
            return { data: configData['rows'], success: false }
        }
    } catch (error) {
        return { data: [], success: false, message: error }
    }
};

configDBConn.orderStageConfigue = async (data) => {
    let { query, values } = await queyGenerator.selectDataQuery(data, 'order_state')
    try {
        let configData = await db.query(query, values);
        if (configData && configData['rowCount'] > 0) {
            return { data: configData['rows'], success: true }
        } else {
            return { data: configData['rows'], success: false }
        }
    } catch (error) {
        return { data: [], success: false, message: error }
    }
};

configDBConn.addOrderStageConfigue = async (data) => {
    let { query, values } = await queyGenerator.insertQuery(data, 'order_state', 'id')
    try {
        let configData = await db.query(query, values);
        if (configData && configData['rowCount'] > 0) {
            return { data: configData['rows'], success: true, statusCode: 200 }
        } else {
            return { data: configData['rows'], success: false, statusCode: 500 }
        }
    } catch (error) {
        console.log("Error in Add/Update Order Stage Configue ", error);
        return { success: false, message: error['message'], statusCode: 500 }
    }
};

configDBConn.UpdateOrderStageConfigue = async (data, whereObj) => {
    if (data && data['id']) {
        delete data['id'];
    }
    let { query, values } = await queyGenerator.updateDataQuery(data, whereObj, 'order_state', 'id')
    try {
        let updateUser = await db.query(query, values);
        if (updateUser && updateUser['rowCount'] > 0) {
            return { success: true, statusCode: 200, message: 'Configuration details updated successfully!' }
        } else if (updateUser && updateUser['rowCount'] == 0) {
            return { success: false, statusCode: 400, message: `Configuration not found for given data !` }
        }
    } catch (error) {
        console.log(error);
        return { success: false, statusCode: 500, message: `Internal server Error` }
    }
};

configDBConn.deleteDataFromDB = async (whereObj) => {
    let { query, values } = await queyGenerator.deleteDataQuery(whereObj, 'order_state')
    try {
        let deleteData = await db.query(query, values);
        if (deleteData && deleteData['rowCount'] > 0) {
            return { success: true, statusCode: 200, message: 'Order stage Configuration deleted successfully!' }
        } else if (deleteData && deleteData['rowCount'] == 0) {
            return { success: false, statusCode: 400, message: `Configuration not found for given data !` }
        }
    } catch (error) {
        console.log(error);
        return { success: false, statusCode: 500, message: `Internal server Error` }
    }
};

module.exports = configDBConn