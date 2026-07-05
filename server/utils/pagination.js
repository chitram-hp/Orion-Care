export function getPagination(req) {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

export function paginatedResponse(res, data, total, page, limit) {
  res.json({
    data,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  });
}

export function buildSort(sortBy = "createdAt", order = "desc") {
  return { [sortBy]: order === "asc" ? 1 : -1 };
}
