const bcrypt = require('bcryptjs');
const saltRound = 10;
const encriptDecript = {};

encriptDecript.hashPassword = async (data) => {
    let { password } = data;
    let salt = bcrypt.genSaltSync(saltRound);
    return bcrypt.hashSync(password, salt);
}

encriptDecript.validatePassword = async (rawPWD, hashPWD) => {
    return bcrypt.compareSync(rawPWD, hashPWD);
}

// encriptDecript.validatePassword = async (rawPWD, hashPWD) => {
//     return bcrypt.(rawPWD, hashPWD);
// }

module.exports = encriptDecript;
