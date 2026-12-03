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
const Product_1 = require("../entity/Product");
const ProductCategory_1 = require("../entity/ProductCategory");
const ProductSituation_1 = require("../entity/ProductSituation");
const PaginationServices_1 = require("../services/PaginationServices");
const router = express_1.default.Router();
// Buscar lista de produtos com paginação e relações
router.get("/products", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const productRepository = data_source_1.AppDataSource.getRepository(Product_1.Product);
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 5;
        // Passando os dois relacionamentos para trazer a categoria e a situação de cada produto
        const result = yield PaginationServices_1.PaginationService.paginate(productRepository, page, limit, { id: "DESC" }, ["productCategory", "productSituation"]);
        res.status(200).json(result);
        return;
    }
    catch (error) {
        res.status(400).json({
            error: true,
            message: error.message || "Erro ao buscar produtos!"
        });
        return;
    }
}));
// Buscar produto por ID (trazendo categoria e situação)
router.get("/products/:id", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const productRepository = data_source_1.AppDataSource.getRepository(Product_1.Product);
        const product = yield productRepository.findOne({
            where: { id: Number(id) },
            relations: {
                productCategory: true,
                productSituation: true
            }
        });
        if (!product) {
            res.status(404).json({ message: "Produto não encontrado com o ID fornecido!" });
            return;
        }
        res.status(200).json(product);
    }
    catch (error) {
        res.status(500).json({ message: "Erro ao listar produto!" });
    }
}));
// Cadastrar novo produto
router.post("/products", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { nameProduct, description, price, productCategoryId, productSituationId } = req.body;
        if (!nameProduct || nameProduct.trim() === "") {
            res.status(400).json({ message: "O campo 'nameProduct' é obrigatório!" });
            return;
        }
        if (price === undefined || price === null) {
            res.status(400).json({ message: "O campo 'price' é obrigatório!" });
            return;
        }
        if (!productCategoryId) {
            res.status(400).json({ message: "O campo 'productCategoryId' é obrigatório!" });
            return;
        }
        if (!productSituationId) {
            res.status(400).json({ message: "O campo 'productSituationId' é obrigatório!" });
            return;
        }
        const productRepo = data_source_1.AppDataSource.getRepository(Product_1.Product);
        const categoryRepo = data_source_1.AppDataSource.getRepository(ProductCategory_1.ProductCategory);
        const situationRepo = data_source_1.AppDataSource.getRepository(ProductSituation_1.ProductSituation);
        // Validar se a categoria existe
        const categoryExists = yield categoryRepo.findOne({ where: { id: Number(productCategoryId) } });
        if (!categoryExists) {
            res.status(400).json({ message: "A categoria de produto informada não existe!" });
            return;
        }
        // Validar se a situação do produto existe
        const situationExists = yield situationRepo.findOne({ where: { id: Number(productSituationId) } });
        if (!situationExists) {
            res.status(400).json({ message: "A situação de produto informada não existe!" });
            return;
        }
        // Verificar se já existe produto com esse nome
        const existingProduct = yield productRepo.findOne({ where: { nameProduct } });
        if (existingProduct) {
            res.status(400).json({
                message: "Já existe um produto com esse nome! Atualize-o com o método PUT ou escolha outro nome para o novo produto."
            });
            return;
        }
        const newProduct = productRepo.create({
            nameProduct,
            description,
            price,
            productCategory: categoryExists,
            productSituation: situationExists
        });
        yield productRepo.save(newProduct);
        res.status(201).json({
            message: "Produto cadastrado com sucesso!",
            product: newProduct
        });
    }
    catch (error) {
        res.status(500).json({ message: "Erro ao cadastrar produto!" });
    }
}));
// Atualizar produto
router.put("/products/:id", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const { nameProduct, description, price, productCategoryId, productSituationId } = req.body;
        const productRepo = data_source_1.AppDataSource.getRepository(Product_1.Product);
        const product = yield productRepo.findOne({ where: { id: Number(id) } });
        if (!product) {
            res.status(404).json({ message: "Produto não encontrado!" });
            return;
        }
        if (nameProduct) {
            const existingName = yield productRepo.findOne({ where: { nameProduct } });
            if (existingName && existingName.id !== Number(id)) {
                res.status(400).json({
                    message: "Já existe outro produto com esse nome! Escolha outro nome."
                });
                return;
            }
            product.nameProduct = nameProduct;
        }
        if (description !== undefined)
            product.description = description;
        if (price !== undefined)
            product.price = price;
        if (productCategoryId) {
            const categoryRepo = data_source_1.AppDataSource.getRepository(ProductCategory_1.ProductCategory);
            const categoryExists = yield categoryRepo.findOne({ where: { id: Number(productCategoryId) } });
            if (!categoryExists) {
                res.status(400).json({ message: "A categoria informada não existe!" });
                return;
            }
            product.productCategory = categoryExists;
        }
        if (productSituationId) {
            const situationRepo = data_source_1.AppDataSource.getRepository(ProductSituation_1.ProductSituation);
            const situationExists = yield situationRepo.findOne({ where: { id: Number(productSituationId) } });
            if (!situationExists) {
                res.status(400).json({ message: "A situação informada não existe!" });
                return;
            }
            product.productSituation = situationExists;
        }
        const updatedProduct = yield productRepo.save(product);
        res.status(200).json({
            message: "Produto atualizado com sucesso!",
            product: updatedProduct
        });
    }
    catch (error) {
        res.status(500).json({ message: "Erro ao atualizar produto!" });
    }
}));
// Remover produto
router.delete("/products/:id", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const productRepo = data_source_1.AppDataSource.getRepository(Product_1.Product);
        const product = yield productRepo.findOne({ where: { id: Number(id) } });
        if (!product) {
            res.status(404).json({ message: "Produto não encontrado!" });
            return;
        }
        yield productRepo.remove(product);
        res.status(200).json({ message: "Produto excluído com sucesso!" });
    }
    catch (error) {
        res.status(500).json({ message: "Erro ao remover produto!" });
    }
}));
exports.default = router;
