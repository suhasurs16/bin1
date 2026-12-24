var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');

var app = express();
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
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
app.use(passport.initialize());

passport.use(new LocalStrategy(
    { usernameField: 'user', passwordField: 'password' },
    (username, password, done) =>
        done(null, username === 'student' &&
        password === '12345' && { username })
));

app.post('/login', passport.authenticate('local', {
    session: false,
    successRedirect: '/success',
    failureRedirect: '/failure'
}));

app.get(['/success', '/failure'], (req, res) => {
    res.send(req.path === '/success'
        ? 'Login Successful! Welcome Student.'
        : 'Invalid Username or Password');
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
