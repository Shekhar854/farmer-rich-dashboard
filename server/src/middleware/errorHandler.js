function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(error, req, res, next) {
  if (!error.statusCode || error.statusCode >= 500) console.error(error);

  if (error.code === 11000) {
    return res.status(409).json({ success: false, message: 'This record already exists.' });
  }

  if (error.name === 'ValidationError') {
    return res.status(400).json({ success: false, message: error.message });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid id format.' });
  }

  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.statusCode ? error.message : 'Something went wrong on the server.'
  });
}

module.exports = { notFound, errorHandler };
