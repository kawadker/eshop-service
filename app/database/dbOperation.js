const db = require('./connection');
const _ = require('lodash');
const encriptDecrypt = require('../services/passwordDecript');
const queyGenerator = require('./commomQueryGenerator');
const { hashPassword } = require('../services/passwordDecript');
const dbOp = {};


dbOp.insertData = async (data) => {
    let { email } = data;
    let checkDuplicate = await checkForExistingUser({ email });
    if (checkDuplicate && checkDuplicate['success']) {
        return { success: false, message: `User already Exist for given Email ID:- '${email}'` }
    }
    let queryObj = await queyGenerator.insertQuery(data, 'users', 'user_id')
    try {
        let result = await db.query(queryObj['query'], queryObj['values']);
        if (result && result['rows'].length > 0) {
            return { success: true, message: `User created Successfully ID: ${result['rows'][0]['user_id']}` }
        }
    } catch (error) {
        console.log("error", error);
        return { success: false, message: error }
    }
};

dbOp.getUser = async (data) => {
    let { password, email } = data
    let getUser = await checkForExistingUser({ email });
    console.log('getUser------------->', getUser);
    
    if (!getUser || !getUser['success']) {
        return { success: false, message: `User does not found with given email ID:- '${email}'`, statusCode: 400 }
    }
    let userObj = getUser['data'][0];
    if (getUser && getUser['success'] && userObj['disabled']) {
        return { success: false, message: `Access removed for given email ID:- '${email}'`, statusCode: 401 }
    }
    let ispasswordMatch = await encriptDecrypt.validatePassword(password, userObj['password']);
    if (!ispasswordMatch) {
        return { success: false, message: `Given password is Incorect please check your Password and try again`, statusCode: 422 }
    }
    delete userObj['password']
    return { success: true, message: ``, data: userObj }
};

dbOp.UpdateLastLogin = async (data) => {
    let { email } = data
    let updateObj = {
        last_login: new Date()
    }
    let { query, values } = await queyGenerator.updateDataQuery(updateObj, { email }, 'users', 'user_id')
    try {
        let updateUser = await db.query(query, values);
        if (updateUser && updateUser['rowCount'] > 0) {
            return { success: true, statusCode: 200, msg: 'User details updated successfully!' }
        } else if (updateUser && updateUser['rowCount'] == 0) {
            return { success: false, statusCode: 400, msg: `User details not found for given ${whereKeys[0]}:- ${values[0]}!` }
        }
    } catch (error) {
        console.log(error);
        return { success: false, statusCode: 500, msg: `Internal server Error` }
    };
};

const getDataQuery = async (data) => {
    let query = `SELECT * FROM PUBLIC.users u LEFT JOIN role_master rm ON u.role = rm.user_role `
    let values = [];
    if (data && !_.isEmpty(data) && Object.keys(data).length > 0) {
        for (let i = 0; i < Object.keys(data).length; i++) {
            if (i == 0) {
                query += ' WHERE '
            }
            if (i > 0) {
                query += ' and '
            }
            query += `u.${Object.keys(data)[i]} = $${1 + i} `
            values.push(data[Object.keys(data)[i]]);
        }
    }
    return await { query, values }
};

const checkForExistingUser = async (data) => {
    let getQueryObj = await getDataQuery(data);
    console.log('getQueryObj------------->', getQueryObj);
    
    try {
        let user = await db.query(getQueryObj['query'], getQueryObj['values']);
        if (user && user['rowCount'] > 0) {
            return { data: user['rows'], success: true }
        } else {
            return { data: user['rows'], success: false }
        }
    } catch (error) {
        return { data: [], success: false, message: error }
    }
};

dbOp.getAllUsers = async (data) => {
    let { query, values, countQuery } = await queyGenerator.getAllUserQuery(data);
    let rawData = await db.query(query, values);
    let count = await db.query(countQuery, values);
    if (!rawData || count.rows[0]['count'] == 0) {
        return { data: [], success: false, msg: `User Not found` }
    }
    rawData['rows'].map(el => delete el['password']);
    return { data: rawData['rows'], count: JSON.parse(count.rows[0]['count']), success: true, msg: `` }
}

dbOp.getUsers = async (data) => {
    let rawData = await checkForExistingUser(data);
    if (!rawData || rawData.data.length == 0) {
        return { data: [], success: false, msg: `User Not found` }
    }
    rawData['data'].map(el => delete el['password']);
    return rawData;
};

dbOp.updateUser = async (data, whereObj) => {
    if (data && data['password'] && data['password'] != '') {
        data['password'] = await hashPassword(data);
    };
    if (data && (data['user_id'] || data['email'])) {
        delete data['user_id'];
        delete data['email'];
    };
    let { query, values } = await queyGenerator.updateDataQuery(data, whereObj, 'users', 'user_id')
    try {
        let updateUser = await db.query(query, values);
        if (updateUser && updateUser['rowCount'] > 0) {
            return { success: true, statusCode: 200, msg: 'User details updated successfully!' }
        } else if (updateUser && updateUser['rowCount'] == 0) {
            return { success: false, statusCode: 400, msg: `User details not found for given ${whereKeys[0]}:- ${values[0]}!` }
        }
    } catch (error) {
        console.log(error);
        return { success: false, statusCode: 500, msg: `Internal server Error` }
    }
};

dbOp.deleteUser = async (whereObj) => {
    let { query, values } = await queyGenerator.deleteDataQuery(whereObj, 'users');
    try {
        let updateUser = await db.query(query, values);
        if (updateUser && updateUser['rowCount'] > 0) {
            return { success: true, statusCode: 200, msg: 'User deleted successfully!' }
        } else if (updateUser && updateUser['rowCount'] == 0) {
            return { success: false, statusCode: 400, msg: `User not found for given details!` }
        }
    } catch (error) {
        console.log(error);
        return { success: false, statusCode: 500, msg: `Internal server Error` }
    }
};

dbOp.getUserRoleConfigue = async () => {
    let { query, values } = await queyGenerator.selectDataQuery(` where user_role > 1`, 'role_master')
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

module.exports = dbOp;