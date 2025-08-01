const _ = require('lodash');
const queryObj = {};

queryObj.insertQuery = async (data, tableName, return_key) => {
    let objectKeys = Object.keys(data);
    let keyname = objectKeys.join();
    let placeHolders = []
    let values = [];
    if (data && !_.isEmpty(data) && objectKeys.length > 0) {
        for (let i = 0; i < objectKeys.length; i++) {
            placeHolders.push(` $${1 + i}`)
            values.push(data[objectKeys[i]]);
        }
    }
    let query = `INSERT INTO public.${tableName} ( ${keyname} ) VALUES ( ${placeHolders.join()})  RETURNING ${return_key}`
    return await { query, values };
};

queryObj.bulkInsertQuery = async (dataArr, tableName, return_key) => {
    let objectKeys = Object.keys(dataArr[0]);
    let keyname = objectKeys.join();
    let values = [];
    if (dataArr && dataArr.length > 0) {
        for (let x = 0; x < dataArr.length; x++) {
            let tempVal = []
            for (let i = 0; i < objectKeys.length; i++) {
                if (objectKeys[i] == 'price' || objectKeys[i] == 'product_details' || objectKeys[i] == 'delivery_add' || objectKeys[i] == 'payment_method') {
                    tempVal.push(`'${JSON.stringify(dataArr[x][objectKeys[i]])}'`);
                } else if (objectKeys[i] == 'images' || objectKeys[i] == 'description') {
                    tempVal.push(`'{${await getArrJoin(dataArr[x][objectKeys[i]])}}'`);
                }
                else
                    tempVal.push(`'${dataArr[x][objectKeys[i]]}'`);
            }
            values.push(`(${tempVal})`);
        }
    }
    let query = `INSERT INTO public.${tableName} ( ${keyname} ) VALUES ${values.join()} RETURNING ${return_key}`
    return await { query, values: [] };
};

// queryObj.commonBulkInsert = async (dataArr, tableName, return_key) => {
//     let objectKeys = Object.keys(dataArr[0]);
//     let keyname = objectKeys.join();
//     let values = [];
//     if (dataArr && dataArr.length > 0) {
//         for (let x = 0; x < dataArr.length; x++) {
//             let tempVal = []
//             for (let i = 0; i < objectKeys.length; i++) {
//                 if (objectKeys[i] == 'price' || objectKeys[i] == 'product_details') {
//                     tempVal.push(`'${JSON.stringify(dataArr[x][objectKeys[i]])}'`);
//                 } else if (objectKeys[i] == 'images' || objectKeys[i] == 'description') {
//                     tempVal.push(`'{${await getArrJoin(dataArr[x][objectKeys[i]])}}'`);
//                 } else
//                     tempVal.push(`'${dataArr[x][objectKeys[i]]}'`);
//             }
//             values.push(`(${tempVal})`);
//         }
//     }
//     let query = `INSERT INTO public.${tableName} ( ${keyname} ) VALUES ${values.join()} RETURNING ${return_key}`
//     return await { query, values: [] };
// };

getArrJoin = async (arr) => {
    arr = arr.map(el => el.replace(/,/g, '%2F'))
    return await arr.join();
};

// queryObj.updateQuery = async (data, whereObj, tableName) => {
//     let query = `UPDATE  public.${tableName} SET `
//     let whereKeys = Object.keys(whereObj);
//     let values = [whereObj[whereKeys[0]]];
//     if (data && data['id']) {
//         delete data['id'];
//     }
//     let keyArr = Object.keys(data)
//     if (data && !_.isEmpty(data) && keyArr.length > 0) {
//         for (let i = 0; i < keyArr.length; i++) {
//             if (i > 0) {
//                 query += ', '
//             }
//             query += `${keyArr[i]} = $${2 + i} `
//             values.push(data[keyArr[i]]);
//         }
//         query += `WHERE ${whereKeys[0]}=$1`
//     }
// };

queryObj.getAllUserQuery = async (whereObj) => {
    let query = `SELECT * FROM public.users u LEFT JOIN role_master rm ON rm.user_role = u.role WHERE u.role > $1`
    let countQuery = `SELECT count(*) FROM public.users u LEFT JOIN role_master rm ON rm.user_role = u.role WHERE u.role > $1`
    let values = [whereObj['role']]
    delete whereObj['role']
    let whereKeys = Object.keys(whereObj);
    for (let i = 0; i < whereKeys.length; i++) {
        if (i >= 0) {
            query += ' AND '
            countQuery += ' AND '
        }
        if (whereKeys[i] == 'search') {
            query += `(lower(u.first_name) LIKE $${2 + i} OR lower(u.last_name) LIKE $${2 + i} OR lower(u.email) LIKE $${2 + i})`;
            countQuery += `(lower(u.first_name) LIKE $${2 + i} OR lower(u.last_name) LIKE $${2 + i} OR lower(u.email) LIKE $${2 + i})`;
            values.push(`%${whereObj[whereKeys[i]].toLowerCase()}%`);
        } else {
            query += `u.${whereKeys[i]} = $${2 + i} `
            countQuery += `u.${whereKeys[i]} = $${2 + i} `
            values.push(whereObj[whereKeys[i]]);
        }
    }
    return { query, countQuery, values }
};

queryObj.selectDataQuery = async (whereObj, tableName) => {
    let query = `SELECT * FROM PUBLIC.${tableName}`
    let values = [];
    let order_query = '';
    let is_orderquery = false
    if (whereObj && !_.isEmpty(whereObj) && Object.keys(whereObj).length > 0 && typeof (whereObj) != 'string' && whereObj['order_key'] && whereObj['order_direction']) {
        order_query += ` ORDER BY ${whereObj['order_key']} ${whereObj['order_direction']}`;
        is_orderquery = true
    }
    delete whereObj['order_key'];
    delete whereObj['order_direction'];
    if (whereObj && !_.isEmpty(whereObj) && Object.keys(whereObj).length > 0 && typeof (whereObj) != 'string') {
        let objkeys = Object.keys(whereObj)
        for (let i = 0; i < objkeys.length; i++) {
            if (i == 0) {
                query += ' WHERE '
            }
            if (i > 0) {
                query += ' and '
            }
            query += `${objkeys[i]} = $${1 + i} `
            values.push(whereObj[objkeys[i]]);
        }
    };
    if (whereObj && typeof (whereObj) == 'string') {
        query += whereObj;
    }
    query += query + is_orderquery ? order_query : '';
    return await { query, values }
};

queryObj.updateDataQuery = async (data, whereObj, tableName, return_key) => {
    let query = `UPDATE public.${tableName} SET `;
    let whereKeys = Object.keys(whereObj);
    let values = [];
    if (data && data['id']) {
        delete data['id'];
    }
    data['updated_at'] = new Date();
    let keyArr = Object.keys(data)
    if (data && !_.isEmpty(data) && keyArr.length > 0) {
        for (let i = 0; i < keyArr.length; i++) {
            if (i > 0) {
                query += ', '
            }
            query += `"${keyArr[i]}" = $${1 + i} `
            values.push(data[keyArr[i]]);
        }
        query += `WHERE `
    }
    if (whereKeys && whereKeys.length > 0) {
        for (let x = 0; x < whereKeys.length; x++) {
            if (x > 0) {
                query += ' and '
            }
            query += `${whereKeys[x]} = $${values.length + 1} `
            values.push(whereObj[whereKeys[x]]);
        }
    }
    query += ` returning ${return_key}`
    return { query, values }
};

queryObj.deleteDataQuery = async (whereObj, tableName) => {
    let query = `DELETE FROM public.${tableName} WHERE `
    let values = [];
    let objectKeys = Object.keys(whereObj);
    if (objectKeys && objectKeys.length > 0) {
        for (let x = 0; x < objectKeys.length; x++) {
            if (x > 0) {
                query += ' AND '
            }
            query += `${objectKeys[x]} = $${values.length + 1} `
            values.push(whereObj[objectKeys[x]]);
        }
    }
    return { query, values };
};

queryObj.getCartDataQuery = async (whereObj) => {
    let query = ``;
    let values = [whereObj['user_id']];
    query = `SELECT c.id, c.product_id ::integer , p.total_quantity ::integer, c.quantity ::integer, p.name, p.images, p.is_deleted,(SELECT price ->> 'price' FROM product WHERE id=p.id):: integer as unit_price, (c.quantity * (SELECT price ->> 'price' FROM product WHERE id=p.id) ::integer) ::integer as sub_total FROM public.cart c LEFT JOIN product p ON p.id = c.product_id WHERE p.is_deleted = false AND c.user_id=$1`;
    let countquery = `SELECT SUM(c.quantity ::integer) cart_quantity FROM public.cart c LEFT JOIN product p ON p.id = c.product_id WHERE  p.is_deleted = false AND user_id=$1`;
    return { query, values, countquery }

};

queryObj.deleteCartDataQuery = async (whereObj) => {
    let values = [whereObj['user_id'], whereObj['id']];
    let query = `DELETE FROM public.cart WHERE user_id=$1 AND product_id=$2`;
    return { query, values };
};

queryObj.selectDataQueryById = async (whereObj) => {
    // let query = `SELECT c.id, c.product_id ::integer, p.total_quantity ::integer, c.quantity ::integer, p.name, p.images, p.is_deleted, (SELECT price ->> 'price' FROM product WHERE id=p.id):: integer as unit_price, (c.quantity * (SELECT price ->> 'price' FROM product WHERE id=p.id) ::integer) ::integer as sub_total FROM public.product p LEFT JOIN cart c ON p.id = c.product_id WHERE p.is_deleted = false AND p.id in (${whereObj.join(',')})`;
    let query = `SELECT case when (c.id is null) then 0 end as id,case when (c.product_id is null) then p.id end as product_id,p.total_quantity ::integer,case when (c.quantity is null) then 0end as quantity, p.name, p.images, p.is_deleted, (SELECT price ->> 'price' FROM product WHERE id=p.id):: integer as unit_price,(c.quantity * (SELECT price ->> 'price' FROM product WHERE id=p.id) ::integer) ::integer as sub_total FROM public.product p LEFT JOIN cart c ON p.id = c.product_id WHERE p.is_deleted = false AND p.id in (${whereObj.join(',')})`
    return { query, values: [] };
};

queryObj.getDataQuery = async (whereObj, tableName) => {
    let query = ``
    let dynamic_query = ` `
    let page_qury = '';
    if (whereObj && whereObj.hasOwnProperty('limit')) {
        page_qury = `OFFSET ${JSON.parse(whereObj['limit'] * JSON.parse(whereObj['page_no']))} LIMIT ${JSON.parse(whereObj['limit'])}`
        delete whereObj['limit']
        delete whereObj['page_no']
    }
    let is_orderquery = false
    let order_query = '';
    if (whereObj && !_.isEmpty(whereObj) && Object.keys(whereObj).length > 0 && typeof (whereObj) != 'string' && whereObj['order_key'] && whereObj['order_direction']) {
        order_query += ` ORDER BY ${whereObj['order_key']} ${whereObj['order_direction']}`;
        is_orderquery = true
    }
    delete whereObj['order_key'];
    delete whereObj['order_direction'];
    let values = [];
    if (whereObj && !_.isEmpty(whereObj) && Object.keys(whereObj).length > 0) {
        for (let i = 0; i < Object.keys(whereObj).length; i++) {
            if (i == 0) {
                query += 'WHERE '
                dynamic_query += 'WHERE '
            }
            if (whereObj && whereObj.hasOwnProperty('search') && Object.keys(whereObj)[i] == 'search') {
                if (i > 0) {
                    query += ' and '
                    dynamic_query += ' and '
                }
                query += `(lower(name) LIKE $${i + 1}) `
                dynamic_query += `(lower(name) LIKE $${i + 1}) `
                values.push(`%${whereObj[Object.keys(whereObj)[i]].toLowerCase()}%`);
            } else {
                if (i > 0) {
                    query += ' and '
                    dynamic_query += ' and '
                }
                query += `${Object.keys(whereObj)[i]} = $${1 + i} `
                dynamic_query += `${Object.keys(whereObj)[i]} = $${1 + i} `
                values.push(whereObj[Object.keys(whereObj)[i]]);
            }
        }
    }
    query += query + is_orderquery ? order_query : '';
    query = query + page_qury;
    let queryObj = {
        count_query: `SELECT COUNT(*) FROM PUBLIC.${tableName} ${dynamic_query}`,
        query: `SELECT * FROM PUBLIC.${tableName} ${query}`,
        values: values
    }
    return await queryObj;
};

module.exports = queryObj;