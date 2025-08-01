require('dotenv').config({ path: '.env' })
const express = require('express');
// const server = require('http').createServer();
const path = require('path')
const authMiddleWare = require('./middlewares/routAuth')


const router = express.Router();
const serveless = require('serverless-http');
const app = express();
const cors = require('cors');
app.use(express.json({ limit: '50mb' }));
// const multer = require('multer');
// const upload = multer({ dest: 'uploads/' })
// app.use(upload.array('photos', 12));
const PORT = process.env.PORT || 3000
app.use(cors({
    origin: ['*', 'http://localhost:4200', 'http://localhost:3000']
}));

app.use(cors());
app.use(express.urlencoded({ extended: true }))

app.use('/images', express.static(path.join(__dirname, 'uploads/images')));

app.use(express.static(path.join(__dirname, 'dist/angular-app')));

require('./routes/router')(router, authMiddleWare)
app.use('/api', router);

// app.use('/**', (req, res) => {
//     res.sendFile(path.join(__dirname, 'dist/angular-app/index.html'))
// });

app.get('/test-app', (req, res) => {
    res.status(200).json({ data: 'server working fine ', success: true }).end();
})
// const io = require('socket.io')(server);
// io.on('connection', client => {
//     client.on('event', data => { name: "test data" });
//     client.on('disconnect', () => { /* … */ });
// });
const server = app.listen(PORT, () => {
    console.log(`server started on port:-${PORT}`)
});

// app.post('/send-notification', (req, res) => {
//     console.log("req", req);
//     const notify = { data: req.body };
//     console.log("socketk-----------------0000000000000000000------>", socket)
//     socket.emit('notification', notify); // Updates Live Notification
//     res.send(notify);
// });

// // Socket Layer over Http Server
// const socket = require('socket.io')(server, {
//     cors: {
//         origins: ['http://localhost:4200']
//     }
// });;
// // On every Client Connection
// socket.on('connection', socket => {
//     console.log("socket object ", socket);
//     console.log('Socket: client connected');
// });


// module.exports.app = app;

module.exports.handler = serveless(app);