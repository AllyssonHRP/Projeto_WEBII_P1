import { FindOptionsOrder, FindOptionsRelations, ObjectLiteral, Repository } from 'typeorm';
// Resultado da paginação
interface PaginationResult<T> {
  error: boolean;
  data: T[];
  currentPage: number;
  lastPage: number;
  totalRecords: number;
}

export class PaginationService<T> {
  static async paginate<T extends ObjectLiteral>(
    repository: Repository<T>,
    page: number = 1,
    limit: number = 10,
    order: FindOptionsOrder<T> = {},
    relations?: string[] // relacionamentos opcionais (ex.: ["situation"]); pode ter vários
  ): Promise<PaginationResult<T>> {
    const totalRecords = await repository.count();
    const lastPage = Math.ceil(totalRecords / limit);
    if(page > lastPage && lastPage > 0) {
      throw new Error(`Página não encontrada! ${lastPage} páginas disponíveis.`);
    }

    // Converter a lista de relacionamentos (ex.: ["situation"]) para o formato do TypeORM ({ situation: true })
    const relationsOptions = relations
      ? (relations.reduce((acc, relation) => ({ ...acc, [relation]: true }), {}) as FindOptionsRelations<T>)
      : undefined;

    const offset = (page - 1) * limit;
    const data = await repository.find({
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
  }
}