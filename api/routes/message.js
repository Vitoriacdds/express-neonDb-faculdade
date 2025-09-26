// api/routes/message.js
import { Router } from "express";

const router = Router();

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const getCtx = (req) => req.context?.models ?? {};

router
  .route("/")
  .get(
    asyncHandler(async (req, res) => {
      const { Message, User } = getCtx(req);
      const messages = await Message.findAll({
        include: [{ model: User, as: "user" }],
      });
      res.json(messages);
    })
  )
  .post(
    asyncHandler(async (req, res) => {
      const { text, userId } = req.body ?? {};

      if (!text || !userId) {
        return res
          .status(400)
          .json({ error: "Texto e userId são obrigatórios." });
      }

      const { User, Message } = getCtx(req);

      const user = await User.findByPk(userId);
      if (!user) {
        return res.status(400).json({ error: "Usuário não existe." });
      }

      const created = await Message.create({ text, userId });
      return res.status(201).json(created);
    })
  );

router.get(
  "/:messageId",
  asyncHandler(async (req, res) => {
    const { messageId } = req.params;
    const { Message, User } = getCtx(req);

    const message = await Message.findByPk(messageId, {
      include: [{ model: User, as: "user" }],
    });

    if (!message) {
      return res.status(404).json({ error: "Mensagem não encontrada." });
    }

    return res.json(message);
  })
);

router.delete(
  "/:messageId",
  asyncHandler(async (req, res) => {
    const { messageId } = req.params;
    const { Message } = getCtx(req);

    const message = await Message.findByPk(messageId);
    if (!message) {
      return res.status(404).json({ error: "Mensagem não encontrada." });
    }

    await message.destroy();
    return res.status(204).send();
  })
);

router.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Erro interno do servidor." });
});

export default router;
