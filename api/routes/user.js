// api/routes/user.js
import { Router } from "express";

const router = Router();

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const getCtx = (req) => req.context?.models ?? {};

const findUserOr404 = async (UserModel, id, res) => {
  const user = await UserModel.findByPk(id);
  if (!user) {
    res.status(404).json({ error: "Usuário não encontrado." });
    return null;
  }
  return user;
};

router
  .route("/")
  .get(
    asyncHandler(async (req, res) => {
      const { User } = getCtx(req);
      const users = await User.findAll();
      res.json(users);
    })
  )
  .post(
    asyncHandler(async (req, res) => {
      const { username, email } = req.body ?? {};
      if (!username || !email) {
        return res
          .status(400)
          .json({ error: "Username e email são obrigatórios." });
      }

      const { User } = getCtx(req);
      try {
        const created = await User.create({ username, email });
        return res.status(201).json(created);
      } catch (error) {
        if (error?.name === "SequelizeUniqueConstraintError") {
          return res
            .status(400)
            .json({ error: "Username ou email já cadastrado." });
        }
        throw error;
      }
    })
  );

router
  .route("/:userId")
  .get(
    asyncHandler(async (req, res) => {
      const { userId } = req.params;
      const { User } = getCtx(req);

      const user = await findUserOr404(User, userId, res);
      if (!user) return;

      res.json(user);
    })
  )
  .put(
    asyncHandler(async (req, res) => {
      const { userId } = req.params;
      const { username, email } = req.body ?? {};
      const { User } = getCtx(req);

      const user = await findUserOr404(User, userId, res);
      if (!user) return;

      try {
        await user.update({ username, email });
        return res.json(user);
      } catch (error) {
        if (error?.name === "SequelizeUniqueConstraintError") {
          return res
            .status(400)
            .json({ error: "Username ou email já cadastrado." });
        }
        throw error;
      }
    })
  )
  .delete(
    asyncHandler(async (req, res) => {
      const { userId } = req.params;
      const { User } = getCtx(req);

      const user = await findUserOr404(User, userId, res);
      if (!user) return;

      await user.destroy();
      return res.status(204).send();
    })
  );

router.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Erro interno do servidor." });
});

export default router;
