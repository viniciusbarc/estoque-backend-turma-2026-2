import { CreateProductController } from "../../src/controllers/CreateProductController";
import { Product } from "../../src/domain/entities/Product";
import { InfrastructureError } from "../../src/InfrastructureError";
import { ProductRepository } from "../../src/repositories/ProductRepository";
import { SqliteConnection } from "../../src/repositories/SqliteConnection";
import { CreateProductUsecase } from "../../src/usecases/CreateProductUsecase";

describe("CreateProduct integration tests", () => {

    const sqliteConnection = new SqliteConnection("db/estoque-test.sqlite");
    const productRepository = new ProductRepository(sqliteConnection);
    const createProductUsecase = new CreateProductUsecase(productRepository);
    const createProductController = new CreateProductController(createProductUsecase);        

    beforeEach(() => {
        sqliteConnection.getDatabase().exec("DELETE FROM products");
    });

    test("should create a new product successfully", async () => {

        const requestMock: any = {
            body: {
                barcode: '123456',
                name: 'Coca Cola 2L'
            }
        };   
        
        const replyMock: any = {
            statusCode: 0,
            data: null,
            status(code: number) {
                this.statusCode = code;
                return this;
            },
            send(data: any) {
                this.data = data;
                return this;
            }
        };

        await createProductController.handle(requestMock, replyMock);

        expect(replyMock.statusCode).toBe(201);
        expect(replyMock.data).toEqual({
            barcode: '123456',
            name: 'Coca Cola 2L',
            quantityInStock: 0
        });

        const existingProduct = productRepository.findByBarcode('123456');
        expect(existingProduct).not.toBeNull();
        expect(existingProduct).toBeInstanceOf(Product);
        if (existingProduct instanceof Product) {
            expect(existingProduct.getBarcode()).toBe('123456');
            expect(existingProduct.getName()).toBe('Coca Cola 2L');
            expect(existingProduct.getQuantityInStock()).toBe(0);
        }

    });

    test("should return 400 when the product already exists", async () => {

        const requestMock: any = {
            body: {
                barcode: '123456',
                name: 'Coca Cola 2L'
            }
        };   
        
        const replyMock: any = {
            statusCode: 0,
            data: null,
            status(code: number) {
                this.statusCode = code;
                return this;
            },
            send(data: any) {
                this.data = data;
                return this;
            }
        };

        sqliteConnection.getDatabase().exec("INSERT INTO products (barcode, name, quantity_in_stock) VALUES ('123456', 'Coca Cola 2L', 0)");
        
        await createProductController.handle(requestMock, replyMock);

        expect(replyMock.statusCode).toBe(400);
        expect(replyMock.data.error).toBe("Product already exists");

    });

    test("should return InfrastructureError when the create fails", async () => {

        const product = Product.rebuild("123456", "Coca Cola 2L", 0);
        sqliteConnection.getDatabase().close();
        const result = productRepository.create(product);

        expect(result).toBeInstanceOf(InfrastructureError);
        expect(result).toHaveProperty("message", "Database error");

    });

});