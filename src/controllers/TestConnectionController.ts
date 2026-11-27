import express, { Request, Response } from "express";

const router = express.Router();

// Rota de teste para verificar se a API está funcionando (útil para o front-end e em produção)
router.get("/test-connection", async (req: Request, res: Response) => {
  res.status(200).json({
    messagem: "Conexão com a API realizada com sucesso!",
  });
  return;
});

// Exportar a instrução da rota
export default router;
