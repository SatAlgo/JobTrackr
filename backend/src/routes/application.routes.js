const { Router } = require("express");
const ctrl = require("../controllers/application.controller");
const validate = require("../middleware/validate");
const wrap = require("../utils/asyncHandler");
const v = require("../validators/application.validator");

const router = Router();
const withId = validate(v.idParamSchema, "params");

router.get("/", validate(v.listQuerySchema, "query"), wrap(ctrl.list));
router.get("/stats", wrap(ctrl.stats));
router.post("/", validate(v.createSchema), wrap(ctrl.create));
router.get("/:id", withId, wrap(ctrl.getOne));
router.patch("/:id", withId, validate(v.updateSchema), wrap(ctrl.update));
router.patch("/:id/status", withId, validate(v.statusSchema), wrap(ctrl.update));
router.delete("/:id", withId, wrap(ctrl.remove));

module.exports = router;
