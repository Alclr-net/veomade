const asyncHandler = (f) => async (req, res, next) => {
  try {
await f(req,res,next)
  } catch (err) {
    res.status(err.code || 500).json({
      success:false,
      error: err.message,
    });
  }
};

// const asyncHandler = (fn) => (req, res, next) =>
//   Promise.resolve(fn(req, res, next)).catch((err) => next(err));
export { asyncHandler };
