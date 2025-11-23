module.exports = function paginate(req) {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(parseInt(req.query.limit) || 20, 100); // max 100
  const offset = (page - 1) * limit;
  return { page, limit, offset };
};

