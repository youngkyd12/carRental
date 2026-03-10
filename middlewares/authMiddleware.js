const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

exports.protect = async (req, res, next) => {
    try {
        let token;
        if (req.cookies && req.cookies.jwt) {
            token = req.cookies.jwt;
        } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token || token === 'loggedout') {
            if (req.originalUrl.startsWith('/api')) {
                return res.status(401).json({ message: 'You are not logged in! Please log in to get access.' });
            }
            return res.redirect('/login');
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'AnhTien_RentalCar_Secret_Key_9999');
        const currentUser = await User.findById(decoded.id);

        if (!currentUser) {
            if (req.originalUrl.startsWith('/api')) {
                return res.status(401).json({ message: 'The user belonging to this token does no longer exist.' });
            }
            return res.redirect('/login');
        }

        req.user = currentUser;
        res.locals.user = currentUser;
        next();
    } catch (err) {
        if (req.originalUrl.startsWith('/api')) {
            return res.status(401).json({ message: 'Invalid token. Please log in again.' });
        }
        return res.redirect('/login');
    }
};

exports.checkUser = async (req, res, next) => {
    let token;
    if (req.cookies && req.cookies.jwt) {
        token = req.cookies.jwt;
    }

    if (token && token !== 'loggedout') {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'AnhTien_RentalCar_Secret_Key_9999');
            const currentUser = await User.findById(decoded.id);
            if (currentUser) {
                res.locals.user = currentUser;
                req.user = currentUser;
                return next();
            }
        } catch (err) {
            res.locals.user = null;
            return next();
        }
    }
    res.locals.user = null;
    next();
};
