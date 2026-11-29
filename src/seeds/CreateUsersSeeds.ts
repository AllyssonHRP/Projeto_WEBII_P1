import { DataSource } from "typeorm";
import { Users } from "../entity/Users";
import { Situation } from "../entity/Situations";
// Importar o bcryptjs para criptografar as senhas
import bcrypt from "bcryptjs";

export default class CreateUsersSeeds {
  // Função que conecta com o banco e cadastra os usuários
  public async run(dataSource: DataSource): Promise<void> {
    console.log("Iniciando o seed para a tabela de usuários...");

    // Obter os repositórios de usuários e de situações
    const userRepository = dataSource.getRepository(Users);
    const situationRepository = dataSource.getRepository(Situation);

    // Verificar se já existem registros na tabela de usuários
    const existingCount = await userRepository.count();

    if (existingCount > 0) {
      console.log("A tabela de usuários já possui registros. Nenhuma alteração foi realizada!");
      return;
    }

    // Verificar se a situação de ID 1 (Ativo) existe, pois o usuário depende dela (chave estrangeira)
    const situation = await situationRepository.findOneBy({ id: 1 });

    if (!situation) {
      console.log("Nenhuma situação encontrada! Execute primeiro o seed da tabela de situações.");
      return;
    }

    // Dados dos usuários que serão cadastrados
    const users = [
      { name: "Allysson", email: "allysson@email.com", password: await bcrypt.hash("123456", 10), situation },
      { name: "Usuário Teste", email: "teste@email.com", password: await bcrypt.hash("123456", 10), situation },
    ];

    // Salvar os usuários no banco de dados
    await userRepository.save(users);

    console.log("Seed concluído com sucesso: usuários cadastrados!");
  }
}
