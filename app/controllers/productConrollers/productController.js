const _ = require('lodash');
const moment = require('moment');
const formidable = require('formidable');
const inputValiator = require('../../services/inputValidatorService');
const dbOperation = require('../../database/productDBOperation');
const tokenOp = require('../../services/jwtDecoder');
const products = {};

products.getProduct = async (req, res, next) => {
    let { query } = req
    try {
        let products = await dbOperation.getPrductFromDB(query);
        return res.status(200).json({ success: true, data: products['data'] }).end();
    } catch (error) {
        console.log("error", error);
        return res.status(500).json({ success: false, message: `Internal server Error` }).end();
    }
};

products.getCategoriesList = async (req, res, next) => {
    try {
        let products = await dbOperation.getCategoryFromDB();
        return res.status(200).json({ success: true, data: products['data'] }).end();
    } catch (error) {
        console.log("error", error);
        return res.status(500).json({ success: false, message: `Internal server Error` }).end();
    }
};

products.addProduct = async (req, res, next) => {
    let { body, headers } = req
    let user_id = headers['userObj']['userData']['user_id']
    body['created_by'] = user_id
    try {
        let product = await dbOperation.addProductIntoDB(body);
        if (product && product['success']) {
            return res.status(200).json({ success: product['success'], data: product['data'][0] }).end();
        } else {
            return res.status(400).json({ success: product['success'], data: product['data'][0], msg: product['message'] }).end();
        }
    } catch (error) {
        console.log("error", error);
        return res.status(500).json({ success: false, message: `Internal server Error` }).end();
    }
};

products.addBulkProduct = async (req, res, next) => {
    let { body, headers } = req
    let user_id = headers['userObj']['userData']['user_id']
    body['created_by'] = user_id
    body = body['data'].map(el => Object.assign(el, { created_by: user_id }))
    try {
        let product = await dbOperation.addBulkProductIntoDB(body, 'product', 'id');
        return res.status(200).json({ success: true, data: product['data'] }).end();
    } catch (error) {
        console.log("error", error);
        return res.status(500).json({ success: false, message: `Internal server Error` }).end();
    }
};

products.updateProduct = async (req, res, next) => {
    let { body, headers } = req;
    let user_id = headers['userObj']['userData']['user_id']
    let whereObj = { id: body['id'] };
    body['created_by'] = user_id;
    let isValidBody = await inputValiator.inputValiator(body, whereObj);
    if (isValidBody && !isValidBody['success']) {
        return res.status(400).json({ success: false, message: isValidBody['msg'] }).end();
    }
    try {
        let updateProduct = await dbOperation.updateProducts(body, whereObj);
        if (!updateProduct || !updateProduct['success']) {
            return res.status(updateProduct['statusCode']).json({ success: updateProduct['success'], data: updateProduct['msg'] }).end();
        }
        return res.status(updateProduct['statusCode']).json({ success: updateProduct['success'], data: updateProduct['msg'] }).end();
    } catch (error) {
        console.log("error", error);
        return res.status(500).json({ success: false, message: `Internal server Error` }).end();
    }
};

products.uploadFiles = async (req, res, next) => {
    const form = formidable({
        multiples: true,
        uploadDir: 'uploads/images/',
        filename: (name, ext, part, form) => {
            return new Date().getTime() + '_' + part.originalFilename;
        }
    });
    form.parse(req, (err, fields, files) => {
        if (err) {
            next(err);
            return;
        }
        let file = files['files'];
        if (_.isArray(file)) {
            file = file.map(el => el['newfilepath'] = `${process.env.BASE_URL}/images/${el['newFilename']}`);
        } else {
            file = [`${process.env.BASE_URL}/images/${file['newFilename']}`]
        }
        return res.status(200).json({ success: true, fields, file }).end();
    });
};

products.addToCart = async (req, res, next) => {
    let { body, headers } = req;
    let userData = headers['userObj']['userData']
    body['user_id'] = userData['user_id']
    let isValidBody = await inputValiator.inputValiator(body, body);
    if (isValidBody && !isValidBody['success']) {
        return res.status(400).json({ success: false, message: isValidBody['msg'] }).end();
    }
    try {
        let addToCart = await dbOperation.addToCarts(body);
        if (!addToCart || !addToCart['success']) {
            return res.status(addToCart['statusCode']).json({ success: addToCart['success'], data: addToCart['msg'] }).end();
        }
        return res.status(addToCart['statusCode']).json({ success: addToCart['success'], msg: addToCart['msg'], data: addToCart['data'][0] }).end();
    } catch (error) {
        console.log("error", error);
        return res.status(500).json({ success: false, message: `Internal server Error` }).end();
    }
};

products.getCartData = async (req, res, next) => {
    let { headers } = req;
    let { user_id } = headers['userObj']['userData']
    console.log('user_id: ', user_id);

    try {
        let getCartDetail = await dbOperation.getCartDetails({ user_id });
        console.log('getCartDetail: ', getCartDetail);
        if (!getCartDetail || !getCartDetail['success']) {
            return res.status(getCartDetail['statusCode']).json({ success: getCartDetail['success'], data: [], msg: getCartDetail['msg'] }).end();
        }
        return res.status(getCartDetail['statusCode']).json({ success: getCartDetail['success'], data: getCartDetail['data'] }).end();
    } catch (error) {
        console.log("error", error);
        return res.status(500).json({ success: false, message: `Internal server Error` }).end();
    }
};

products.getProductByProductId = async (req, res, next) => {
    let { body } = req;
    console.log('body: ', body);
    try {
        let getCartDetail = await dbOperation.getCartDetailsById(body['ids']);
        console.log('getCartDetail: ', getCartDetail);
        if (!getCartDetail || !getCartDetail['success']) {
            return res.status(getCartDetail['statusCode']).json({ success: getCartDetail['success'], data: [], msg: getCartDetail['msg'] }).end();
        }
        return res.status(getCartDetail['statusCode']).json({ success: getCartDetail['success'], data: getCartDetail['data'] }).end();
    } catch (error) {
        console.log("error", error);
        return res.status(500).json({ success: false, message: `Internal server Error` }).end();
    }
};

products.getCartCount = async (req, res, next) => {
    let { headers } = req;
    let { user_id } = headers['userObj']['userData']
    try {
        let getCartDetail = await dbOperation.getCartCount({ user_id });
        if (!getCartDetail || !getCartDetail['success']) {
            return res.status(getCartDetail['statusCode']).json({ success: getCartDetail['success'], data: getCartDetail['msg'] }).end();
        }
        return res.status(getCartDetail['statusCode']).json({ success: getCartDetail['success'], data: getCartDetail['data'][0] }).end();
    } catch (error) {
        console.log("error", error);
        return res.status(500).json({ success: false, message: `Internal server Error` }).end();
    }
};

products.deleteCartItem = async (req, res, next) => {
    let { headers, body, params } = req;
    let id = JSON.parse(params['id'])
    let { user_id } = headers['userObj']['userData']
    try {
        let getCartDetail = await dbOperation.deleteCart({ user_id, id });
        if (!getCartDetail || !getCartDetail['success']) {
            return res.status(getCartDetail['statusCode']).json({ success: getCartDetail['success'], data: getCartDetail['msg'] }).end();
        }
        return res.status(getCartDetail['statusCode']).json({ success: getCartDetail['success'], data: getCartDetail['msg'] }).end();
    } catch (error) {
        console.log("error", error);
        return res.status(500).json({ success: false, message: `Internal server Error` }).end();
    }
};

products.getOrders = async (req, res, next) => {
    let { query, headers } = req;
    let { user_id, role } = headers['userObj']['userData']
    if ((role > 2) && (!query['user_id'] || (query['user_id'] == undefined))) {
        query = Object.assign(query, { user_id })
    }
    try {
        let products = await dbOperation.getOrders(query);
        return res.status(products['statusCode']).json({ success: products['success'], result: { data: products['data']['data'], count: products['data']['count'] }, msg: products['msg'] }).end();
    } catch (error) {
        console.log("error", error);
        return res.status(500).json({ success: false, message: `Internal server Error` }).end();
    }
};

products.addOrder = async (req, res, next) => {
    let { body, headers } = req
    let user_id = headers['userObj']['userData']['user_id']
    body['user_id'] = user_id
    try {
        let product = await dbOperation.addOrders(body);
        return res.status(200).json({ success: true, data: product['data'][0] }).end();
    } catch (error) {
        console.log("error", error);
        return res.status(500).json({ success: false, message: `Internal server Error` }).end();
    }
};

products.addBulkOrders = async (req, res, next) => {
    let { body, headers } = req
    let user_id = headers['userObj']['userData']['user_id']
    body['user_id'] = user_id
    // body['updated_at'] = new Date()
    // body['created_at'] = new Date()
    body = body['data'].map(el => Object.assign(el, { user_id }))
    try {
        let product = await dbOperation.addBulkProductIntoDB(body, 'orders', 'id');
        return res.status(200).json({ success: true, data: product['data'] }).end();
    } catch (error) {
        console.log("error", error);
        return res.status(500).json({ success: false, message: `Internal server Error` }).end();
    }
};

products.getOrderCount = async (req, res, next) => {
    let { body, query, headers } = req
    try {
        let product = await dbOperation.getOrdersCount(query);
        return res.status(200).json({ success: true, data: product['data'][0] }).end();
    } catch (error) {
        console.log("error", error);
        return res.status(500).json({ success: false, message: `Internal server Error` }).end();
    }
}

module.exports = products;