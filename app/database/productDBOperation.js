const db = require('./connection');
const _ = require('lodash');
const queryGenerator = require('./commomQueryGenerator');
const productdbOp = {};

const getDataQuery = async (data) => {
    let query = ``
    let dynamic_query = ` `
    let page_qury = '';
    if (data && data.hasOwnProperty('limit')) {
        page_qury = `OFFSET ${JSON.parse(data['limit'] * JSON.parse(data['page_no']))} LIMIT ${JSON.parse(data['limit'])}`
        delete data['limit']
        delete data['page_no']
    }
    let values = [];
    if (data && !_.isEmpty(data) && Object.keys(data).length > 0) {
        for (let i = 0; i < Object.keys(data).length; i++) {
            if (i == 0) {
                query += 'WHERE '
                dynamic_query += 'WHERE '
            }
            if (i > 0) {
                query += ' and '
                dynamic_query += ' and '
            }
            query += `${Object.keys(data)[i]} = $${1 + i} `
            dynamic_query += `${Object.keys(data)[i]} = $${1 + i} `
            values.push(data[Object.keys(data)[i]]);
        }
    }
    query = query + page_qury;
    let queryObj = {
        count_query: `SELECT COUNT(*) FROM PUBLIC.product ${dynamic_query}`,
        query: `SELECT * FROM PUBLIC.product ${query}`,
        values: values
    }
    return await queryObj;
};

productdbOp.getPrductFromDB = async (data) => {
    let getQueryObj = await getDataQuery(data);
    try {
        let products_count = await db.query(getQueryObj['count_query'], getQueryObj['values']);
        let products = await db.query(getQueryObj['query'], getQueryObj['values']);
        if (products && products['rowCount'] > 0) {
            return { data: { result: products['rows'], count: JSON.parse(products_count['rows'][0]['count']) }, success: true }
        } else {
            return { data: products['rows'], success: false }
        }
    } catch (error) {
        return { data: [], success: false, message: error }
    }
};

productdbOp.getCategoryFromDB = async () => {
    let getQueryObj = await queryGenerator.selectDataQuery({}, 'categories');
    try {
        let products = await db.query(getQueryObj['query'], getQueryObj['values']);
        if (products && products['rowCount'] > 0) {
            return { data: products['rows'], success: true }
        } else {
            return { data: products['rows'], success: false }
        }
    } catch (error) {
        console.log("error", error);
        return { data: [], success: false, message: error }
    }
};

productdbOp.addProductIntoDB = async (data) => {
    let getQueryObj = await queryGenerator.insertQuery(data, 'product', 'id');
    try {
        let products = await db.query(getQueryObj['query'], getQueryObj['values']);
        if (products && products['rowCount'] > 0) {
            return { data: products['rows'], success: true }
        } else {
            return { data: products['rows'], success: false }
        }
    } catch (error) {
        console.log("error", error);
        return { data: [], success: false, message: error }
    }
};

productdbOp.addBulkProductIntoDB = async (data, tableName, return_key) => {
    let getQueryObj = await queryGenerator.bulkInsertQuery(data, tableName, return_key);
    try {
        let products = await db.query(getQueryObj['query'], getQueryObj['values']);
        if (products && products['rowCount'] > 0) {
            return { data: products['rows'], success: true }
        } else {
            return { data: products['rows'], success: false }
        }
    } catch (error) {
        console.log("error", error);
        return { data: [], success: false, message: error }
    }
};

productdbOp.updateProducts = async (data, whereObj) => {
    let { query, values } = await queryGenerator.updateDataQuery(data, whereObj, 'product', 'id')
    try {
        let updateProduct = await db.query(query, values);
        if (updateProduct && updateProduct['rowCount'] > 0) {
            return { success: true, statusCode: 200, msg: 'Product details updated successfully!' }
        } else if (updateProduct && updateProduct['rowCount'] == 0) {
            return { success: false, statusCode: 400, msg: `Product details not found for given ${whereKeys[0]}:- ${values[0]}!` }
        }
    } catch (error) {
        console.log(error);
        return { success: false, statusCode: 500, msg: `Internal server Error` }
    }
};

productdbOp.addToCarts = async (data) => {
    let whereObj = { ...data };
    delete whereObj['quantity']
    try {
        let getCartQuery = await queryGenerator.selectDataQuery(whereObj, 'cart');
        let checkIfProductExist = await db.query(getCartQuery['query'], getCartQuery['values']);
        if (checkIfProductExist && checkIfProductExist['rowCount'] > 0) {
            let quantity = JSON.parse(checkIfProductExist['rows'][0]['quantity']) + data['quantity']
            let { query, values } = await queryGenerator.updateDataQuery({ quantity }, whereObj, 'cart', 'id')
            let addCart = await db.query(query, values);
            if (addCart && addCart['rowCount'] > 0) {
                return { success: true, statusCode: 200, data: addCart['rows'], msg: 'Cart details updated successfully!' }
            } else {
                return { statusCode: 200, data: addCart['rows'], success: false }
            }
        } else {
            let insertQueryObj = await queryGenerator.insertQuery(data, 'cart', 'id');
            let addCart = await db.query(insertQueryObj['query'], insertQueryObj['values']);
            if (addCart && addCart['rowCount'] > 0) {
                return { success: true, statusCode: 200, data: addCart['rows'] }
            } else {
                return { statusCode: 200, data: addCart['rows'], success: false }
            }
        }
    } catch (error) {
        console.log("error", error);
        return { statusCode: 400, data: [], success: false, message: error }
    };
};

productdbOp.getCartDetails = async (whereObj) => {
    let getQueryObj = await queryGenerator.getCartDataQuery(whereObj);
    try {
        let getCartproducts = await db.query(getQueryObj['query'], getQueryObj['values']);
        if (getCartproducts && getCartproducts['rowCount'] > 0) {
            return { statusCode: 200, data: getCartproducts['rows'], success: true }
        } else {
            return { statusCode: 200, data: getCartproducts['rows'], success: false }
        }
    } catch (error) {
        console.log("error", error);
        return { statusCode: 500, data: [], success: false, message: error }
    }
};

productdbOp.getCartDetailsById = async (dataArr) => {
    let { query, values } = await queryGenerator.selectDataQueryById(dataArr);
    console.log('query, values: ', query, values);
    try {
        let getCartproducts = await db.query(query, values);
        console.log('getCartproducts: ', getCartproducts);
        if (getCartproducts && getCartproducts['rowCount'] > 0) {
            return { statusCode: 200, data: getCartproducts['rows'], success: true }
        } else {
            return { statusCode: 200, data: getCartproducts['rows'], success: false, msg: 'Cart data not found for given Ids' }
        }
    } catch (error) {
        console.log("error", error);
        return { statusCode: 500, data: [], success: false, message: error }
    }
};

productdbOp.getCartCount = async (whereObj) => {
    let { countquery, values } = await queryGenerator.getCartDataQuery(whereObj);
    try {
        let getCartproducts = await db.query(countquery, values);
        if (getCartproducts && getCartproducts['rowCount'] > 0) {
            return { statusCode: 200, data: getCartproducts['rows'], success: true }
        } else {
            return { statusCode: 400, data: getCartproducts['rows'], success: false }
        }
    } catch (error) {
        console.log("error", error);
        return { statusCode: 500, data: [], success: false, message: error }
    }
};

productdbOp.deleteCart = async (whereObj) => {
    let { query, values } = await queryGenerator.deleteCartDataQuery(whereObj);
    try {
        let getCartproducts = await db.query(query, values);
        if (getCartproducts && getCartproducts['rowCount'] > 0) {
            return { statusCode: 200, data: getCartproducts['rows'], msg: 'Item removed from Cart successfully!', success: true }
        } else {
            return { statusCode: 200, data: getCartproducts['rows'], msg: 'Item already removed from Cart !', success: true }
        }
    } catch (error) {
        console.log("error", error);
        return { statusCode: 500, data: [], success: false, msg: error }
    }
};

productdbOp.getOrders = async (whereObj) => {
    let { count_query, query, values } = await queryGenerator.getDataQuery(whereObj, 'orders');
    try {
        let getOrder = await db.query(query, values);
        let getOrderCount = await db.query(count_query, values);
        if (getOrder && getOrderCount && getOrderCount['rowCount'] > 0) {
            return { statusCode: 200, data: { data: getOrder['rows'], count: JSON.parse(getOrderCount['rows'][0]['count']) }, success: true }
        } else {
            return { statusCode: 500, data: [], msg: 'Internal server Error !', success: false }
        }
    } catch (error) {
        console.log("error", error);
        return { statusCode: 500, data: [], success: false, msg: error }
    }
};

productdbOp.addOrders = async (data) => {
    let getQueryObj = await queryGenerator.insertQuery(data, 'orders', 'id');
    try {
        let products = await db.query(getQueryObj['query'], getQueryObj['values']);
        if (products && products['rowCount'] > 0) {
            return { data: products['rows'], success: true }
        } else {
            return { data: products['rows'], success: false }
        }
    } catch (error) {
        console.log("error", error);
        return { data: [], success: false, message: error }
    };
};

// productdbOp.addBulkOrders = async (data) => {
//     let getQueryObj = await queryGenerator.bulkInsertQuery(data, 'orders', 'id');
//     try {
//         let products = await db.query(getQueryObj['query'], getQueryObj['values']);
//         if (products && products['rowCount'] > 0) {
//             return { data: products['rows'], success: true }
//         } else {
//             return { data: products['rows'], success: false }
//         }
//     } catch (error) {
//         console.log("error", error);
//         return { data: [], success: false, message: error }
//     }
// };

productdbOp.getOrdersCount = async (data) => {
    let query = `select
                    count(*)::int  as "Total",
                    count(*) filter (where status='Delivered')::int as "Delivered",
                    count(*) filter (where status='Cancelled')::int as "Cancelled",
                    count(*) filter (where status='In-Progress')::int as "Active"
                from 
                    orders o 
                where 
                    user_id = $1`;
    let values = [data['user_id']]
    try {
        let products = await db.query(query, values);
        if (products && products['rowCount'] > 0) {
            return { data: products['rows'], success: true }
        } else {
            return { data: products['rows'], success: false }
        }
    } catch (error) {
        console.log("error", error);
        return { data: [], success: false, message: error }
    };
}

module.exports = productdbOp;
