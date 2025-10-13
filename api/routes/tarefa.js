// api/routes/tarefa.js
import { Router } from "express";
const router = Router();

router.get("/", async (req, res) => {
  try {
    const tarefas = await req.context.models.Tarefa.findAll();
    res.json(tarefas);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Erro interno do servidor." });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const tarefa = await req.context.models.Tarefa.findByPk(req.params.id);
    if (!tarefa) return res.status(404).json({ error: "Tarefa não encontrada." });
    res.json(tarefa);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Erro interno do servidor." });
  }
});

router.post("/", async (req, res) => {
  try {
    const { descricao, concluida } = req.body;
    if (!descricao) return res.status(400).json({ error: "descricao é obrigatória." });

    const tarefa = await req.context.models.Tarefa.create({
      descricao,
      ...(typeof concluida === "boolean" ? { concluida } : {}),
    });

    res.status(201).json(tarefa);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Erro interno do servidor." });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const tarefa = await req.context.models.Tarefa.findByPk(req.params.id);
    if (!tarefa) return res.status(404).json({ error: "Tarefa não encontrada." });

    const { descricao, concluida } = req.body;
    await tarefa.update({
      ...(descricao !== undefined ? { descricao } : {}),
      ...(concluida !== undefined ? { concluida } : {}),
    });

    res.json(tarefa);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Erro interno do servidor." });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const tarefa = await req.context.models.Tarefa.findByPk(req.params.id);
    if (!tarefa) return res.status(404).json({ error: "Tarefa não encontrada." });

    await tarefa.destroy();
    res.status(204).send();
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Erro interno do servidor." });
  }
});

export default router;