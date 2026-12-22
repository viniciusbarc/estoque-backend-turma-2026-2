import { CreateProductInputController } from "../../src/controllers/CreateProductInputController";
import { ProductRepository } from "../../src/repositories/ProductRepository";
import { ProductInputRepository } from "../../src/repositories/ProductInputRepository";
import { SqliteConnection } from "../../src/repositories/SqliteConnection";
import { CreateProductInputUsecase } from "../../src/usecases/CreateProductInputUsecase";

describe("CreateProductInput integration tests", () => {

    const connection = new SqliteConnection(":memory:");
    const database = connection.getDatabase();

    const productRepository = new ProductRepository(connection);
    const inputRepository = new ProductInputRepository(connection);

    const usecase = new CreateProductInputUsecase(
        productRepository,
        inputRepository
    );

    const controller = new CreateProductInputController(usecase);

    let requestMock: any;
    let replyMock: any;

    beforeEach(() => {

        database.exec("DELETE FROM product_input");
        database.exec("DELETE FROM products");

        database.exec(`
            INSERT INTO products (barcode, name, quantity_in_stock)
            VALUES ('123456', 'Coca Cola 2L', 10)
        `);

        requestMock = {
            body: {
                barcode: "123456",
                dateOrder: "2026-01-01T12:00:00Z",
                quantity: 5
            }
        };

        replyMock = {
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
    });

    afterAll(() => {
        database.close();
    });

    function expectStockUnchanged() {

        const product = database.prepare(`
            SELECT quantity_in_stock
            FROM products WHERE barcode = ?
        `).get("123456");

        expect(product).toEqual({
            quantity_in_stock: 10
        });

        const inputs = database.prepare(`
            SELECT COUNT(*) AS total FROM product_input
        `).get();

        expect(inputs).toEqual({ total: 0 });
    }


    describe("Happy Path", () => {

        test("should create a product input successfully", async () => {

            await controller.handle(requestMock, replyMock);

            expect(replyMock.statusCode).toBe(201);

            expect(replyMock.data).toEqual({
                barcode: "123456",
                dateOrder: new Date("2026-01-01T12:00:00Z"),
                dateInput: expect.any(Date),
                quantity: 5,
                quantityInStock: 15
            });

            const product = database.prepare(`
                SELECT quantity_in_stock
                FROM products WHERE barcode = ?
            `).get("123456");

            expect(product).toEqual({
                quantity_in_stock: 15
            });

            const input = database.prepare(`
                SELECT barcode, quantity, order_date
                FROM product_input
            `).all();

            expect(input).toEqual([{
                barcode: "123456",
                quantity: 5,
                order_date: "2026-01-01T12:00:00.000Z"
            }]);
        });
    });

    // CAMINHOS DE ERRO

    describe("Sad Paths", () => {
        test("should return an error when updating a nonexistent product", () => {

            const result = inputRepository.create(
                "999999",
                5,
                new Date()
            );

            expect(result).toBeInstanceOf(Error);
            expect(result).toHaveProperty("message", "Database error");

            expectStockUnchanged();
        });

        test("should return 400 when product does not exist", async () => {

            requestMock.body.barcode = "999999";

            await controller.handle(requestMock, replyMock);

            expect(replyMock.statusCode).toBe(400);
            expect(replyMock.data.error).toBe("Product not found");

            expectStockUnchanged();
        });

        test("should return 400 when quantity is negative", async () => {

            requestMock.body.quantity = -5;

            await controller.handle(requestMock, replyMock);

            expect(replyMock.statusCode).toBe(400);
            expect(replyMock.data.error).toBe(
                "Quantity must be a positive integer"
            );

            expectStockUnchanged();
        });

        test("should return 400 when quantity is zero", async () => {

            requestMock.body.quantity = 0;

            await controller.handle(requestMock, replyMock);

            expect(replyMock.statusCode).toBe(400);
            expect(replyMock.data.error).toBe(
                "Quantity must be a positive integer"
            );

            expectStockUnchanged();
        });

        test("should return 400 when order date is in the future", async () => {

            requestMock.body.dateOrder = "2099-01-01T12:00:00Z";

            await controller.handle(requestMock, replyMock);

            expect(replyMock.statusCode).toBe(400);
            expect(replyMock.data.error).toBe(
                "Input date cannot be before order date"
            );

            expectStockUnchanged();
        });

        test("should return 400 when order date is invalid", async () => {

            requestMock.body.dateOrder = "invalid-date";

            await controller.handle(requestMock, replyMock);

            expect(replyMock.statusCode).toBe(400);
            expect(replyMock.data.error).toBe("Order date is invalid");

            expectStockUnchanged();
        });

        test("should return 400 when request body is missing", async () => {

            requestMock.body = undefined;

            await controller.handle(requestMock, replyMock);

            expect(replyMock.statusCode).toBe(400);
            expect(replyMock.data.error).toBe(
                "Request body is required"
            );

            expectStockUnchanged();
        });

        test("should return 500 when product lookup fails", async () => {

            const brokenConnection = new SqliteConnection(":memory:");

            const brokenProductRepository =
                new ProductRepository(brokenConnection);

            const brokenUsecase = new CreateProductInputUsecase(
                brokenProductRepository,
                inputRepository
            );

            const brokenController =
                new CreateProductInputController(brokenUsecase);

            brokenConnection.getDatabase().close();

            await brokenController.handle(requestMock, replyMock);

            expect(replyMock.statusCode).toBe(500);
            expect(replyMock.data.error).toBe("Database error");

            expectStockUnchanged();
        });

        test("should return 500 and rollback when input fails", async () => {

            database.exec(`
                CREATE TRIGGER fail_product_input
                BEFORE INSERT ON product_input
                BEGIN
                    SELECT RAISE(ABORT, 'Forced database error');
                END;
            `);

            try {

                await controller.handle(requestMock, replyMock);

                expect(replyMock.statusCode).toBe(500);
                expect(replyMock.data.error).toBe("Database error");

                expectStockUnchanged();

            } finally {

                database.exec("DROP TRIGGER fail_product_input");
            }
        });
    });
});