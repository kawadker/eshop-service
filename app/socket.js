require('dotenv').config({ path: '.env' })
const express = require('express');
// const server = require('http').createServer();
const path = require('path')


const router = express.Router();
const app = express();
const cors = require('cors');
app.use(express.json({ limit: '50mb' }));
const SOCKET_PORT = process.env.SOCKET_PORT || 5003
app.use(cors({
    origin: ['*', 'http://localhost:4200', 'http://localhost:5003']
}));

app.use(cors());
app.use(express.urlencoded({ extended: true }))

app.use('/api', router);

// const io = require('socket.io')(server);
// io.on('connection', client => {
//     client.on('event', data => { name: "test data" });
//     client.on('disconnect', () => { /* … */ });
// });
const server = app.listen(SOCKET_PORT, () => {
    console.log(`server started on port:-${SOCKET_PORT}`)
});

app.post('/send-notification', (req, res) => {
    console.log("req", req);
    const notify = { data: req.body };
    socket.emit('notification', notify); // Updates Live Notification
    res.send(notify);
});

// Socket Layer over Http Server
const socket = require('socket.io')(server, {
    cors: {
        origins: ['http://localhost:4200']
    }
});;
// On every Client Connection
socket.on('connection', socket => {
    console.log('Socket: client connected');
});
