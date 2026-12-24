var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');

var app = express();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'jade');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/users', usersRouter);

var jwt = require('jsonwebtoken');
var JWT_SECRET = 'myJWTSecretKey';

app.post('/login', function(req, res) {
  var username = req.body.username;
  var password = req.body.password;
  if (username === 'student' && password === '1234') {
    var token = jwt.sign({ username: username }, JWT_SECRET, { expiresIn: '1h' });
    res.json({ message: 'Login Successful', token: token });
  } else {
    res.status(401).send('Invalid Username or Password');
  }
});

function verifyToken(req, res, next) {
  var authHeader = req.headers['authorization'];
  var token = authHeader && authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).send('Access Denied. Token Missing');
  }
  jwt.verify(token, JWT_SECRET, function(err, decoded) {
    if (err) {
      return res.status(403).send('Invalid or Expired Token');
    }
    req.user = decoded;
    next();
  });
}

app.get('/profile', verifyToken, function(req, res) {
  res.send('Welcome ' + req.user.username);
});

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
