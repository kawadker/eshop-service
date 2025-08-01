const jwt = require('jsonwebtoken');
const tokenEncodeDecode = {};
require('dotenv').config({ path: '.env' })

tokenEncodeDecode.decodeToken = async (token) => {
    try {
        if (token && token !== undefined) {
            let isTokenVAl = await tokenEncodeDecode.verifyToken(token)
            if (!isTokenVAl || !isTokenVAl['success']) {
                return isTokenVAl
            }
            let userObj = isTokenVAl['data']
            let isTokenExpired = (userObj['exp'] * 1000) < new Date().getTime()
            let userData = { ...userObj, isTokenExpired }
            return { success: true, data: userData }
        } else {
            return { success: false, msg: "Unable to verify the Token" }
        }
    } catch (error) {
        return { success: false, msg: "Unable to verify the Token" }
    }
};
tokenEncodeDecode.generateToken = async (dataObj) => {
    // let token = await jwt.sign({ userData: dataObj }, process.env.JWT_SECRET, { expiresIn: '1h' })
    let token = await jwt.sign({ userData: dataObj }, process.env.JWT_SECRET)
    return token;
}

tokenEncodeDecode.restPasswordToken = async (dataObj) => {
    let token = await jwt.sign({ userData: dataObj }, process.env.JWT_SECRET, { expiresIn: '10m' })
    return token;
}

tokenEncodeDecode.verifyToken = async (token) => {
    let access_token = token.split(' ')[1] || token
    try {
        return jwt.verify(access_token, process.env.JWT_SECRET, (err, data) => {
            if (err) {
                return { success: false, msg: err['message'] }
            } else {
                return { success: true, data: data }
            }
        });
    } catch (error) {
        return { success: false, msg: error }
    }
}

module.exports = tokenEncodeDecode;