import express, { Request, Response } from "express";
import * as yup from "yup";
import { Not } from "typeorm";

import { AppDataSource } from "../data-source";
import { Situation } from "../entity/Situations";
import { PaginationService } from "../services/PaginationServices";

const router = express.Router()

// Rota para buscar todas as situações com paginação
router.get("/situations", async (req: Request, res: Response) => {
  try {

    var data = req.body;
    // Validação dos dados recebidos

    const schema = yup.object().shape({
      nameSituation: yup.string()
        .required("O nome da situação é obrigatório")
        .min(3, "O nome da situação deve ter no mínimo 3 caracteres")
    });

    await schema.validate(data, { abortEarly: false });

    const situationRepository = AppDataSource.getRepository(Situation);

    // Obter o número da página a partir da query string, padrão é 1
    const page = Number(req.query.page) || 1;

    // Limite de situações por página

    const limite = Number(req.query.limit) || 10;

    const result = await PaginationService.paginate(situationRepository, page, limite, { id: "DESC" });

    res.status(200).json(result);
    return;

  } catch (error) {
    if (error instanceof yup.ValidationError) {
      res.status(400).json({
        messagem: error.errors,
      });
      return;
    }
    
    res.status(500).json({
      messagem: "Erro ao buscar situações!",
    });
  }
});

// Buscar uma situação específica pelo ID
router.get("/situations/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const situationRepository = AppDataSource.getRepository(Situation);
    const situations = await situationRepository.findOneBy({ id: parseInt(String(id), 10) })
    if (!situations) {
      res.status(404).json({
        messagem: "Situação não encontrada!",
      });
      return;
    }
    res.status(200).json(situations)
    return;
  } catch (error) {
    res.status(500).json({
      messagem: "Erro ao buscar situações!",
    });
    return;
  }
});

// Atualizar uma situação específica pelo ID
router.put("/situations/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    var data = req.body;
    const situationRepository = AppDataSource.getRepository(Situation);
    const situations = await situationRepository.findOneBy({ id: parseInt(String(id), 10) })
    if (!situations) {
      res.status(404).json({
        messagem: "Situação não encontrada!",
      });
      return;
    }

    // Verificar se já existe OUTRA situação com o mesmo nome (ignorando o próprio registro)
    if (data.nameSituation) {
      const existingSituation = await situationRepository.findOne({
        where: {
          nameSituation: data.nameSituation,
          id: Not(parseInt(String(id), 10)),
        },
      });

      if (existingSituation) {
        res.status(400).json({
          messagem: "Já existe uma situação cadastrada com esse nome!",
        });
        return;
      }
    }

    situationRepository.merge(situations, data);
    const updatedSituation = await situationRepository.save(situations);
    res.status(200).json({
      messagem: "Situação atualizada com sucesso!",
      situation: updatedSituation
    });
  } catch (error) {
    res.status(500).json({
      messagem: "Erro ao atualizar situações!",
    });
    return;
  }
});

// Deletar uma situação específica pelo ID
router.delete("/situations/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const situationRepository = AppDataSource.getRepository(Situation);
    const situations = await situationRepository.findOneBy({ id: parseInt(String(id), 10) })
    if (!situations) {
      res.status(404).json({
        messagem: "Situação não encontrada!",
      });
      return;
    }
    await situationRepository.remove(situations);
    res.status(200).json({
      messagem: "Situação removida com sucesso!",
    });
  } catch (error) {
    res.status(500).json({
      messagem: "Erro ao remover situações!",
    });
  }
});

// Criar uma nova situação
router.post("/situations", async (req: Request, res: Response) => {
  try {
    var data = req.body;
    const newSituationRepository = AppDataSource.getRepository(Situation);

    // Verificar se já existe uma situação com o mesmo nome
    const existingSituation = await newSituationRepository.findOne({
      where: { nameSituation: data.nameSituation },
    });

    if (existingSituation) {
      res.status(400).json({
        messagem: "Já existe uma situação cadastrada com esse nome!",
      });
      return;
    }

    const newSituation = newSituationRepository.create(data);
    await newSituationRepository.save(newSituation);

    res.status(201).json({
      messagem: "Situação criada com sucesso!",
      situation: newSituation
    });
  } catch (error) {

    res.status(500).json({
      messagem: "Erro ao criar situação!",
    });
  }

});

// Exportar a instrução da rota

export default router;