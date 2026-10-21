"use strict";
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
const data_source_1 = require("../data-source");
const ProductSituation_1 = require("../entity/ProductSituation");
const PaginationServices_1 = require("../services/PaginationServices");
const router = express_1.default.Router();
router.get("/product-situations", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const repository = data_source_1.AppDataSource.getRepository(ProductSituation_1.ProductSituation);
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 5;
        const result = yield PaginationServices_1.PaginationService.paginate(repository, page, limit, { id: "DESC" });
        res.status(200).json(result);
        return;
    }
    catch (error) {
        res.status(400).json({
            error: true,
            message: error.message || "Erro ao buscar situações de produtos!"
        });
        return;
    }
}));
router.get("/product-situations/:id", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const repository = data_source_1.AppDataSource.getRepository(ProductSituation_1.ProductSituation);
        const productSituation = yield repository.findOne({
            where: { id: Number(id) }
        });
        if (!productSituation) {
            res.status(404).json({
                message: "Situação de produto não encontrada com o ID fornecido!"
            });
            return;
        }
        res.status(200).json(productSituation);
    }
    catch (error) {
        res.status(500).json({
            message: "Erro ao listar situação de produto!"
        });
    }
}));
router.put("/product-situations/:id", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        var data = req.body;
        const { id } = req.params;
        const { nameProductSituations } = req.body;
        if (!nameProductSituations || nameProductSituations.trim() === "") {
            res.status(400).json({
                message: "O campo 'nameProductSituations' é obrigatório!"
            });
            return;
        }
        const repository = data_source_1.AppDataSource.getRepository(ProductSituation_1.ProductSituation);
        const productSituation = yield repository.findOne({
            where: { id: Number(id) }
        });
        if (!productSituation) {
            res.status(404).json({
                message: "Situação de produto não encontrada!"
            });
            return;
        }
        const existing = yield repository.findOne({
            where: { nameProductSituations }
        });
        if (existing && existing.id !== Number(id)) {
            res.status(400).json({
                message: "Já existe uma situação com esse nome! Atualize-a com o método PUT ou escolha outro nome para a nova situação."
            });
            return;
        }
        repository.merge(productSituation, data);
        const updated = yield repository.save(productSituation);
        res.status(200).json({
            message: "Situação de produto atualizada com sucesso!",
            productSituation: updated
        });
    }
    catch (error) {
        res.status(500).json({
            message: "Erro ao atualizar situação de produto!"
        });
    }
}));
router.delete("/product-situations/:id", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const repository = data_source_1.AppDataSource.getRepository(ProductSituation_1.ProductSituation);
        const productSituation = yield repository.findOne({
            where: { id: Number(id) }
        });
        if (!productSituation) {
            res.status(404).json({
                message: "Situação de produto não encontrada!"
            });
            return;
        }
        yield repository.remove(productSituation);
        res.status(200).json({
            message: "Situação de produto excluída com sucesso!"
        });
    }
    catch (error) {
        res.status(500).json({
            message: "Erro ao remover situação de produto!"
        });
    }
}));
router.post("/product-situations", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        var data = req.body;
        const { nameProductSituations } = req.body;
        if (!nameProductSituations || nameProductSituations.trim() === "") {
            res.status(400).json({
                message: "O campo 'nameProductSituations' é obrigatório!"
            });
            return;
        }
        const repository = data_source_1.AppDataSource.getRepository(ProductSituation_1.ProductSituation);
        const existing = yield repository.findOne({
            where: { nameProductSituations }
        });
        if (existing) {
            res.status(400).json({
                message: "Já existe uma situação com esse nome! Atualize-a com o método PUT ou escolha outro nome para a nova situação."
            });
            return;
        }
        const newProductSituation = repository.create(data);
        yield repository.save(newProductSituation);
        res.status(201).json({
            message: "Situação de produto cadastrada com sucesso!",
            productSituation: newProductSituation
        });
    }
    catch (error) {
        res.status(500).json({
            message: "Erro ao cadastrar situação de produto!"
        });
    }
}));
exports.default = router;
