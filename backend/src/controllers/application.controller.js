const service = require("../services/application.service");

exports.list = async (req, res) => {
  const { items, pagination } = await service.list(req.user.userId, req.valid.query);
  res.json({ data: items, pagination });
};

exports.stats = async (req, res) => {
  res.json({ data: await service.stats(req.user.userId) });
};

exports.getOne = async (req, res) => {
  res.json({ data: await service.getById(req.user.userId, req.valid.params.id) });
};

exports.create = async (req, res) => {
  res.status(201).json({ data: await service.create(req.user.userId, req.valid.body) });
};

exports.update = async (req, res) => {
  res.json({ data: await service.update(req.user.userId, req.valid.params.id, req.valid.body) });
};

exports.remove = async (req, res) => {
  await service.remove(req.user.userId, req.valid.params.id);
  res.status(204).end();
};
