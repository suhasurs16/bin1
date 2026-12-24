var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');

var app = express();

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'jade');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/users', usersRouter);
const j = require('jsonwebtoken');

app.post('/login', (req, res) =>
    req.body.username == 'admin' && req.body.password == '1234'
    ? res.json({token: j.sign({username:'admin'}, 'vvce', {expiresIn:'1h'})})
    : res.status(401).send('Invalid credentials')
);

app.get('/home', (req, res) => {
    try {
        res.send('Welcome ' + j.verify(
            (req.headers.authorization || '').split(' ')[1], 'vvce').username);
    } catch {
        res.status(401).send('Invalid or expired token');
    }
});


app.use(function(req, res, next) {
  next(createError(404));
});


app.use(function(err, req, res, next) {
  
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};


  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
