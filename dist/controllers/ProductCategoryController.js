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
const ProductCategory_1 = require("../entity/ProductCategory");
const PaginationServices_1 = require("../services/PaginationServices");
const router = express_1.default.Router();
// Buscar lista de todas as categorias cadastradas no banco de dados com paginação
router.get("/product-categories", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const categoryRepository = data_source_1.AppDataSource.getRepository(ProductCategory_1.ProductCategory);
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 5;
        const result = yield PaginationServices_1.PaginationService.paginate(categoryRepository, page, limit, { id: "DESC" });
        res.status(200).json(result);
        return;
    }
    catch (error) {
        res.status(400).json({
            error: true,
            message: error.message || "Erro ao buscar categorias!"
        });
        return;
    }
}));
// Buscar a visualização do item cadastrado em categoria por ID
router.get("/product-categories/:id", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const categoryRepository = data_source_1.AppDataSource.getRepository(ProductCategory_1.ProductCategory);
        const category = yield categoryRepository.findOne({
            where: {
                id: Number(id)
            }
        });
        if (!category) {
            res.status(404).json({
                message: "Categoria não encontrada com o ID fornecido!"
            });
            return;
        }
        res.status(200).json(category);
    }
    catch (error) {
        res.status(500).json({
            message: "Erro ao listar categorias!"
        });
    }
}));
// Alterar a visualização do item cadastrado em categoria
router.put("/product-categories/:id", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        var data = req.body;
        const { id } = req.params;
        const { nameProductCategories } = req.body;
        if (nameProductCategories === "" || nameProductCategories === undefined || nameProductCategories === null || nameProductCategories.trim() === "" || nameProductCategories.length === 0 || !nameProductCategories) {
            res.status(400).json({
                message: "O campo 'nameProductCategories' é obrigatório!"
            });
            return;
        }
        const categoryRepository = data_source_1.AppDataSource.getRepository(ProductCategory_1.ProductCategory);
        const category = yield categoryRepository.findOne({
            where: {
                id: Number(id)
            }
        });
        if (!category) {
            res.status(404).json({
                message: "Categoria não encontrada!"
            });
            return;
        }
        const existingCategory = yield categoryRepository.findOne({
            where: { nameProductCategories }
        });
        if (existingCategory && existingCategory.id !== Number(id)) {
            res.status(400).json({
                message: "Já existe uma categoria com esse nome!"
            });
            return;
        }
        // Atualiza os dados
        categoryRepository.merge(category, data);
        const updateCategory = yield categoryRepository.save(category);
        res.status(200).json({
            message: "Categoria atualizada com sucesso!",
            category: updateCategory
        });
    }
    catch (error) {
        res.status(500).json({
            message: "Erro ao atualizar categoria!"
        });
    }
}));
// Remover a visualização do item cadastrado em categoria
router.delete("/product-categories/:id", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const categoryRepository = data_source_1.AppDataSource.getRepository(ProductCategory_1.ProductCategory);
        const category = yield categoryRepository.findOne({
            where: {
                id: Number(id)
            }
        });
        if (!category) {
            res.status(404).json({
                message: "Categoria não encontrada!"
            });
            return;
        }
        // Remover os dados
        yield categoryRepository.remove(category);
        res.status(200).json({
            message: "Categoria excluída com sucesso!",
        });
    }
    catch (error) {
        res.status(500).json({
            message: "Erro ao remover categoria!"
        });
    }
}));
// Criar a categoria cadastrada no banco de dados    
router.post("/product-categories", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        var data = req.body;
        const { nameProductCategories } = req.body;
        if (nameProductCategories === "" || nameProductCategories === undefined || nameProductCategories === null || nameProductCategories.trim() === "" || nameProductCategories.length === 0 || !nameProductCategories) {
            res.status(400).json({
                message: "O campo 'nameProductCategories' é obrigatório!"
            });
            return;
        }
        const categoryRepository = data_source_1.AppDataSource.getRepository(ProductCategory_1.ProductCategory);
        const existingCategory = yield categoryRepository.findOne({
            where: { nameProductCategories }
        });
        if (existingCategory) {
            res.status(400).json({
                message: "Já existe uma categoria com esse nome! Atualize-a com o método PUT ou escolha outro nome para a nova categoria."
            });
            return;
        }
        else {
            const newCategory = categoryRepository.create(data);
            yield categoryRepository.save(newCategory);
            res.status(201).json({
                message: "Categoria cadastrada com sucesso!",
                category: newCategory
            });
        }
    }
    catch (error) {
        res.status(500).json({
            message: "Erro ao cadastrar categoria!"
        });
    }
}));
exports.default = router;
