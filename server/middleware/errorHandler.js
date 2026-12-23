const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode <= 200 ? 500 : res.statusCode;
  let message = err.message;

  if (err.name === "MulterError") {
    if (err.code === "LIMIT_FILE_SIZE") {
      statusCode = 413;
      message = "File is too large. Keep it under 20MB.";
    } else {
      statusCode = 400;
    }
  } else if (err.statusCode) {
    statusCode = err.statusCode;
  }

  res.status(statusCode);
  res.json({
    message,
    stack: process.env.NODE_ENV === "development" ? err.stack : null,
  });
};

export default errorHandler;
