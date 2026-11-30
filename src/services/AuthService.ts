// Importar as variáveis de ambiente (.env), pois o segredo do token fica lá
import dotenv from "dotenv";
// Importar a biblioteca para gerar o token JWT
import jwt from "jsonwebtoken";
// Importar a conexão com o banco de dados
import { AppDataSource } from "../data-source";
// Importar a entidade de usuário
import { Users } from "../entity/Users";

dotenv.config();

export class AuthService {
  // Criar o repositório do usuário a partir da entidade Users
  private userRepository = AppDataSource.getRepository(Users);

  // Método para autenticar o usuário com e-mail e senha
  // Retorna os dados do usuário e o token, ou lança um erro se as credenciais forem inválidas
  async login(email: string, password: string): Promise<{ id: number; name: string; email: string; token: string }> {
    // Buscar o usuário no banco de dados pelo e-mail
    const user = await this.userRepository.findOne({
      where: { email },
    });

    // Se o usuário não existir, lançar um erro
    // Boa prática: não dizer se o erro foi no e-mail ou na senha
    if (!user) {
      throw new Error("Usuário ou senha inválidos!");
    }

    // Verificar se a senha digitada confere com a senha criptografada do banco
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      throw new Error("Usuário ou senha inválidos!");
    }

    // Gerar o token JWT com o ID do usuário, expirando em 7 dias
    // (em desenvolvimento 7 dias; em produção o ideal é no máximo 1 dia)
    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET as string,
      { expiresIn: "7d" }
    );

    // Retornar os dados do usuário e o token
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      token,
    };
  }
}
