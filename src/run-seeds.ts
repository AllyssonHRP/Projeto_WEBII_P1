import { AppDataSource } from "./data-source";
import CreateSituationsSeeds from "./seeds/CreateSituationsSeeds";
import CreateUsersSeeds from "./seeds/CreateUsersSeeds";

const runSeeds = async () => {
  console.log("Conectando ao banco de dados...");

  await AppDataSource.initialize()
  console.log("Conexão com o banco de dados estabelecida com sucesso!");

  try {

    const situationsSeeds = new CreateSituationsSeeds();
    await situationsSeeds.run(AppDataSource);

    // O seed de usuários vem DEPOIS do de situações, pois o usuário depende de uma situação cadastrada
    const usersSeeds = new CreateUsersSeeds();
    await usersSeeds.run(AppDataSource);
  }
  catch (error) {
    console.error("Erro ao executar as seeds:", error);
  }finally {
    await AppDataSource.destroy();
    console.log("Conexão com o banco de dados encerrada.");
    // Encerrar o processo (o data-source.ts também abre uma conexão ao ser importado)
    process.exit(0);
  }
}

runSeeds();