var express = require('express');
var router = express.Router();
var path = require('path');

/* GET registration page. */
router.get('/signup', function(req, res, next) {
    res.sendFile(path.join(__dirname, '../public/register.html'));
});

module.exports = router;
