import express from "express";

// Importar a biblioteca para permitir conexão externa
import cors from "cors";

import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(express.json());

// Criar o middleware para permitir requisição externa
app.use(cors());

import AuthController from "./controllers/AuthController";
import SituationsController from "./controllers/SituationsController";
import ProductCategoryController from "./controllers/ProductCategoryController";
import ProductSituationController from "./controllers/ProductSituationController";
import ProductController from "./controllers/ProductController";
import TestConnectionController from "./controllers/TestConnectionController";
import UsersController from "./controllers/UsersController";


import { AppDataSource } from "./data-source"; 

app.use("/", AuthController);
app.use("/", ProductCategoryController);
app.use("/", SituationsController);
app.use("/", UsersController);
app.use("/", ProductSituationController);
app.use("/", ProductController);
app.use("/", TestConnectionController);

app.listen(process.env.PORT || 8080, () => {
  console.log(`Servidor rodando na porta ${process.env.PORT}: http://localhost:${process.env.PORT}`);
});