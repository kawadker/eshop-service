const _ = require('lodash')
const validator = {};
const validatorObj = {
    "createUser": {
        required: ["first_name", "last_name", "mobile", "email", "role", "password"],
        isarry: [],
        isObj: []
    },
    "getUser": {
        required: ["email", "password"],
        isarry: [],
        isObj: []
    },
    "updateUser": {
        required: ["email", "password"],
        isarry: [],
        isObj: []
    },
    "cartObj": {
        required: ["user_id", "product_id", "quantity"],
        isarry: [],
        isObj: []
    }
}

validator.inputValiator = async (data, validObj) => {
    let response = {
        success: true,
        msg: ''
    };
    if (_.isEmpty(data)) {
        response['success'] = false;
        response['msg'] = 'Missing required input';
    }
    if (!validObj || validObj == '') {
        return response;
    }
    let keyArray = []
    if (validObj && typeof (validObj) == "object") {
        keyArray = Object.keys(validObj)
    } else {
        keyArray = validatorObj[validObj]['required']
    }
    keyArray.forEach(key => {
        if (!data[key] || data[key] == '' || data[key] == undefined || data[key].length == 0) {
            response['success'] = false;
            response['msg'] += `Missing required input "${key}" `;
        }
    });
    return response;
}


module.exports = validator;