import multer from 'multer';

export function notFound(_req, res) {
  res.status(404).json({ message: 'Route not found' });
}

// Express recognises error handlers by their four arguments.
export function errorHandler(err, _req, res, _next) {
  let status = err.status || err.statusCode || 500;
  let { message } = err;

  if (err instanceof multer.MulterError) {
    status = 400;
    if (err.code === 'LIMIT_FILE_SIZE') message = 'Image must be smaller than 3 MB';
  } else if (err.name === 'ValidationError') {
    status = 400;
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid id';
  } else if (err.code === 11000) {
    status = 409;
    message = `That ${Object.keys(err.keyValue || {})[0] || 'value'} is already taken`;
  }

  if (status >= 500) {
    console.error(err);
    message = 'Something went wrong on our side';
  }
  res.status(status).json({ message });
}
