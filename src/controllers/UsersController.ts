// Importar o Express para criar as rotas e os tipos de Request e Response
import express, { Request, Response } from "express";
// Importar a conexão com o banco de dados
import { AppDataSource } from "../data-source";
// Importar as entidades
import { Users } from "../entity/Users";
import { Situation } from "../entity/Situations";
// Importar o serviço de paginação
import { PaginationService } from "../services/PaginationServices";
// Importar a biblioteca Yup para validar os campos
import * as yup from "yup";
// Importar o Not do TypeORM para ignorar o próprio ID na edição
import { Not } from "typeorm";
// Importar o bcryptjs para criptografar a senha
import bcrypt from "bcryptjs";
// Importar o middleware que valida o token (rota restrita)
import { verifyToken } from "../middlewares/AuthMiddleware";

// Criar a aplicação Express
const router = express.Router();

// Esquema de validação dos dados do usuário (usado no cadastro e na edição)
const userSchema = yup.object().shape({
  name: yup.string()
    .required("O campo nome é obrigatório!")
    .min(3, "O campo nome deve ter no mínimo 3 caracteres!"),
  email: yup.string()
    .email("E-mail inválido!")
    .required("O campo e-mail é obrigatório!"),
  situationId: yup.number()
    .typeError("A situação deve ser um número!")
    .required("O campo situação é obrigatório!"),
});

// Esquema de validação do cadastro: os mesmos campos + a senha (obrigatória no cadastro)
const createUserSchema = userSchema.shape({
  password: yup.string()
    .required("O campo senha é obrigatório!")
    .min(6, "O campo senha deve ter no mínimo 6 caracteres!"),
});

// Listar os usuários com paginação
// Rota restrita: precisa enviar o token no cabeçalho (Authorization: Bearer <token>)
// Postman: GET http://localhost:8080/users?page=1&limit=10
router.get("/users", verifyToken, async (req: Request, res: Response) => {
  try {
    // Obter o repositório da entidade Users
    const userRepository = AppDataSource.getRepository(Users);

    // Página atual (padrão 1) e limite de registros por página (padrão 10)
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    // Buscar os usuários com paginação em ordem decrescente de ID
    const result = await PaginationService.paginate(userRepository, page, limit, { id: "DESC" });

    // Retornar a lista de usuários
    res.status(200).json(result);
    return;
  } catch (error: any) {
    res.status(500).json({
      messagem: error.message || "Erro ao listar os usuários!",
    });
    return;
  }
});

// Visualizar um usuário específico
// Postman: GET http://localhost:8080/users/1
router.get("/users/:id", async (req: Request, res: Response) => {
  try {
    // Obter o ID enviado pela rota
    const { id } = req.params;

    // Buscar o usuário no banco de dados pelo ID, trazendo a situação vinculada
    const userRepository = AppDataSource.getRepository(Users);
    const user = await userRepository.findOne({
      where: { id: parseInt(String(id), 10) },
      relations: { situation: true },
    });

    // Se o usuário não existir, retornar 404
    if (!user) {
      res.status(404).json({
        messagem: "Usuário não encontrado!",
      });
      return;
    }

    // Retornar os dados do usuário
    res.status(200).json(user);
    return;
  } catch (error) {
    res.status(500).json({
      messagem: "Erro ao visualizar o usuário!",
    });
    return;
  }
});

// Cadastrar um novo usuário
// Postman: POST http://localhost:8080/users
// Corpo (JSON): { "name": "Allysson", "email": "allysson@email.com", "password": "123456", "situationId": 1 }
router.post("/users", async (req: Request, res: Response) => {
  try {
    // Receber os dados enviados no corpo da requisição
    const data = req.body;

    // Validar os dados com o Yup (incluindo a senha)
    await createUserSchema.validate(data, { abortEarly: false });

    // Obter os repositórios de usuários e situações
    const userRepository = AppDataSource.getRepository(Users);
    const situationRepository = AppDataSource.getRepository(Situation);

    // Verificar se já existe um usuário com o mesmo e-mail (o e-mail é único)
    const existingUser = await userRepository.findOne({
      where: { email: data.email },
    });

    if (existingUser) {
      res.status(400).json({
        messagem: "Já existe um usuário cadastrado com esse e-mail!",
      });
      return;
    }

    // Verificar se a situação informada existe
    const situation = await situationRepository.findOneBy({ id: Number(data.situationId) });

    if (!situation) {
      res.status(400).json({
        messagem: "A situação informada não existe!",
      });
      return;
    }

    // Criptografar a senha antes de salvar (peso 10)
    data.password = await bcrypt.hash(data.password, 10);

    // Criar o novo usuário com os dados recebidos
    const newUser = userRepository.create({
      name: data.name,
      email: data.email,
      password: data.password,
      situation,
    });

    // Salvar o usuário no banco de dados
    await userRepository.save(newUser);

    // Retornar o usuário cadastrado
    res.status(201).json({
      messagem: "Usuário cadastrado com sucesso!",
      user: newUser,
    });
    return;
  } catch (error) {
    // Erro de validação do Yup
    if (error instanceof yup.ValidationError) {
      res.status(400).json({
        messagem: error.errors,
      });
      return;
    }

    // Erro de servidor
    res.status(500).json({
      messagem: "Erro ao cadastrar o usuário!",
    });
    return;
  }
});

// Editar um usuário
// Postman: PUT http://localhost:8080/users/1
// Corpo (JSON): { "name": "Allysson", "email": "allysson@email.com", "situationId": 1 }
router.put("/users/:id", async (req: Request, res: Response) => {
  try {
    // Obter o ID da rota e os dados do corpo da requisição
    const { id } = req.params;
    const data = req.body;

    // Validar os dados com o Yup
    await userSchema.validate(data, { abortEarly: false });

    // Obter os repositórios
    const userRepository = AppDataSource.getRepository(Users);
    const situationRepository = AppDataSource.getRepository(Situation);

    // Verificar se o usuário existe
    const user = await userRepository.findOneBy({ id: parseInt(String(id), 10) });

    if (!user) {
      res.status(404).json({
        messagem: "Usuário não encontrado!",
      });
      return;
    }

    // Verificar se já existe OUTRO usuário com o mesmo e-mail (ignorando o próprio registro)
    const existingUser = await userRepository.findOne({
      where: {
        email: data.email,
        id: Not(parseInt(String(id), 10)),
      },
    });

    if (existingUser) {
      res.status(400).json({
        messagem: "Já existe um usuário cadastrado com esse e-mail!",
      });
      return;
    }

    // Verificar se a situação informada existe
    const situation = await situationRepository.findOneBy({ id: Number(data.situationId) });

    if (!situation) {
      res.status(400).json({
        messagem: "A situação informada não existe!",
      });
      return;
    }

    // Atualizar os dados do usuário
    userRepository.merge(user, {
      name: data.name,
      email: data.email,
      situation,
    });

    // Salvar as alterações no banco de dados
    const updatedUser = await userRepository.save(user);

    // Retornar o usuário atualizado
    res.status(200).json({
      messagem: "Usuário atualizado com sucesso!",
      user: updatedUser,
    });
    return;
  } catch (error) {
    // Erro de validação do Yup
    if (error instanceof yup.ValidationError) {
      res.status(400).json({
        messagem: error.errors,
      });
      return;
    }

    // Erro de servidor
    res.status(500).json({
      messagem: "Erro ao atualizar o usuário!",
    });
    return;
  }
});

// Alterar somente a senha do usuário
// Postman: PATCH http://localhost:8080/users-password/1
// Corpo (JSON): { "password": "123456" }
router.patch("/users-password/:id", async (req: Request, res: Response) => {
  try {
    // Obter o ID da rota e os dados do corpo da requisição
    const { id } = req.params;
    const data = req.body;

    // Validar a senha com o Yup
    const passwordSchema = yup.object().shape({
      password: yup.string()
        .required("O campo senha é obrigatório!")
        .min(6, "O campo senha deve ter no mínimo 6 caracteres!"),
    });

    await passwordSchema.validate(data, { abortEarly: false });

    // Obter o repositório da entidade Users
    const userRepository = AppDataSource.getRepository(Users);

    // Buscar o usuário pelo ID
    const user = await userRepository.findOneBy({ id: parseInt(String(id), 10) });

    if (!user) {
      res.status(404).json({
        messagem: "Usuário não encontrado!",
      });
      return;
    }

    // Criptografar a nova senha (peso 10)
    data.password = await bcrypt.hash(data.password, 10);

    // Atualizar somente a senha
    userRepository.merge(user, { password: data.password });

    // Salvar a alteração no banco de dados
    const updatedUser = await userRepository.save(user);

    // Retornar mensagem de sucesso
    res.status(200).json({
      messagem: "Senha do usuário atualizada com sucesso!",
      user: updatedUser,
    });
    return;
  } catch (error) {
    // Erro de validação do Yup
    if (error instanceof yup.ValidationError) {
      res.status(400).json({
        messagem: error.errors,
      });
      return;
    }

    // Erro de servidor
    res.status(500).json({
      messagem: "Erro ao atualizar a senha do usuário!",
    });
    return;
  }
});

// Apagar um usuário
// Postman: DELETE http://localhost:8080/users/1
router.delete("/users/:id", async (req: Request, res: Response) => {
  try {
    // Obter o ID enviado pela rota
    const { id } = req.params;

    // Buscar o usuário no banco de dados
    const userRepository = AppDataSource.getRepository(Users);
    const user = await userRepository.findOneBy({ id: parseInt(String(id), 10) });

    // Se o usuário não existir, retornar 404
    if (!user) {
      res.status(404).json({
        messagem: "Usuário não encontrado!",
      });
      return;
    }

    // Remover o usuário do banco de dados
    await userRepository.remove(user);

    // Retornar mensagem de sucesso
    res.status(200).json({
      messagem: "Usuário apagado com sucesso!",
    });
    return;
  } catch (error) {
    res.status(500).json({
      messagem: "Erro ao apagar o usuário!",
    });
    return;
  }
});

// Exportar as rotas (sem isso o index.ts não consegue usar o controller)
export default router;
