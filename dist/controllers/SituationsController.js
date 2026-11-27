"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const yup = __importStar(require("yup"));
const typeorm_1 = require("typeorm");
const data_source_1 = require("../data-source");
const Situations_1 = require("../entity/Situations");
const PaginationServices_1 = require("../services/PaginationServices");
const router = express_1.default.Router();
// Rota para buscar todas as situações com paginação
router.get("/situations", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        var data = req.body;
        // Validação dos dados recebidos
        const schema = yup.object().shape({
            nameSituation: yup.string()
                .required("O nome da situação é obrigatório")
                .min(3, "O nome da situação deve ter no mínimo 3 caracteres")
        });
        yield schema.validate(data, { abortEarly: false });
        const situationRepository = data_source_1.AppDataSource.getRepository(Situations_1.Situation);
        // Obter o número da página a partir da query string, padrão é 1
        const page = Number(req.query.page) || 1;
        // Limite de situações por página
        const limite = Number(req.query.limit) || 10;
        const result = yield PaginationServices_1.PaginationService.paginate(situationRepository, page, limite, { id: "DESC" });
        res.status(200).json(result);
        return;
    }
    catch (error) {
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
}));
// Buscar uma situação específica pelo ID
router.get("/situations/:id", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const situationRepository = data_source_1.AppDataSource.getRepository(Situations_1.Situation);
        const situations = yield situationRepository.findOneBy({ id: parseInt(String(id), 10) });
        if (!situations) {
            res.status(404).json({
                messagem: "Situação não encontrada!",
            });
            return;
        }
        res.status(200).json(situations);
        return;
    }
    catch (error) {
        res.status(500).json({
            messagem: "Erro ao buscar situações!",
        });
        return;
    }
}));
// Atualizar uma situação específica pelo ID
router.put("/situations/:id", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        var data = req.body;
        const situationRepository = data_source_1.AppDataSource.getRepository(Situations_1.Situation);
        const situations = yield situationRepository.findOneBy({ id: parseInt(String(id), 10) });
        if (!situations) {
            res.status(404).json({
                messagem: "Situação não encontrada!",
            });
            return;
        }
        // Verificar se já existe OUTRA situação com o mesmo nome (ignorando o próprio registro)
        if (data.nameSituation) {
            const existingSituation = yield situationRepository.findOne({
                where: {
                    nameSituation: data.nameSituation,
                    id: (0, typeorm_1.Not)(parseInt(String(id), 10)),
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
        const updatedSituation = yield situationRepository.save(situations);
        res.status(200).json({
            messagem: "Situação atualizada com sucesso!",
            situation: updatedSituation
        });
    }
    catch (error) {
        res.status(500).json({
            messagem: "Erro ao atualizar situações!",
        });
        return;
    }
}));
// Deletar uma situação específica pelo ID
router.delete("/situations/:id", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const situationRepository = data_source_1.AppDataSource.getRepository(Situations_1.Situation);
        const situations = yield situationRepository.findOneBy({ id: parseInt(String(id), 10) });
        if (!situations) {
            res.status(404).json({
                messagem: "Situação não encontrada!",
            });
            return;
        }
        yield situationRepository.remove(situations);
        res.status(200).json({
            messagem: "Situação removida com sucesso!",
        });
    }
    catch (error) {
        res.status(500).json({
            messagem: "Erro ao remover situações!",
        });
    }
}));
// Criar uma nova situação
router.post("/situations", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        var data = req.body;
        const newSituationRepository = data_source_1.AppDataSource.getRepository(Situations_1.Situation);
        // Verificar se já existe uma situação com o mesmo nome
        const existingSituation = yield newSituationRepository.findOne({
            where: { nameSituation: data.nameSituation },
        });
        if (existingSituation) {
            res.status(400).json({
                messagem: "Já existe uma situação cadastrada com esse nome!",
            });
            return;
        }
        const newSituation = newSituationRepository.create(data);
        yield newSituationRepository.save(newSituation);
        res.status(201).json({
            messagem: "Situação criada com sucesso!",
            situation: newSituation
        });
    }
    catch (error) {
        res.status(500).json({
            messagem: "Erro ao criar situação!",
        });
    }
}));
// Exportar a instrução da rota
exports.default = router;
