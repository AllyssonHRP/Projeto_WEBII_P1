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
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaginationService = void 0;
class PaginationService {
    static paginate(repository_1) {
        return __awaiter(this, arguments, void 0, function* (repository, page = 1, limit = 10, order = {}, relations // relacionamentos opcionais (ex.: ["situation"]); pode ter vários
        ) {
            const totalRecords = yield repository.count();
            const lastPage = Math.ceil(totalRecords / limit);
            if (page > lastPage && lastPage > 0) {
                throw new Error(`Página não encontrada! ${lastPage} páginas disponíveis.`);
            }
            // Converter a lista de relacionamentos (ex.: ["situation"]) para o formato do TypeORM ({ situation: true })
            const relationsOptions = relations
                ? relations.reduce((acc, relation) => (Object.assign(Object.assign({}, acc), { [relation]: true })), {})
                : undefined;
            const offset = (page - 1) * limit;
            const data = yield repository.find({
                take: limit,
                skip: offset,
                order,
                relations: relationsOptions, // trazer os dados das tabelas relacionadas
            });
            return {
                error: false,
                data,
                currentPage: page,
                lastPage,
                totalRecords,
            };
        });
    }
}
exports.PaginationService = PaginationService;
