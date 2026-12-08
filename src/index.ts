import fastify from 'fastify';
import { SqliteConnection } from './repositories/SqliteConnection';
import { ProductRepository } from './repositories/ProductRepository';
import { CreateProductUsecase } from './usecases/CreateProductUsecase';
import { CreateProductController } from './controllers/CreateProductController';
import { ProductInputRepository } from './repositories/ProductInputRepository';
import { CreateProductInputUsecase } from './usecases/CreateProductInputUsecase';
import { CreateProductInputController } from './controllers/CreateProductInputController';

const app = fastify();

const sqliteConnection = new SqliteConnection("db/estoque.sqlite");
const productRepository = new ProductRepository(sqliteConnection);
const createProductUsecase = new CreateProductUsecase(productRepository);
const createProductController = new CreateProductController(createProductUsecase);

const productInputRepository = new ProductInputRepository(sqliteConnection);
const createProductInputUsecase = new CreateProductInputUsecase(productRepository, productInputRepository);
const createProductInputController = new CreateProductInputController(createProductInputUsecase);

app.post('/products', async (request, reply) => {
  await createProductController.handle(request, reply);
});

app.post('/product-inputs', async (request, reply) => {
  await createProductInputController.handle(request, reply);
});

app.listen({ port: 3000 }, (err, address) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.log(`Server listening at ${address}`);
});