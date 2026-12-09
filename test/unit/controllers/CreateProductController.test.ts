import { CreateProductController } from "../../../src/controllers/CreateProductController";
import { InfrastructureError } from "../../../src/InfrastructureError";
import type { CreateProductUsecaseInterface, CreateProductUsecaseOutput } from "../../../src/usecases/CreateProductUsecase";

describe('CreateProductController tests', () => {

    test('should return 201 when product is created successfully', async () => {

        const requestMock: any = {
            body: {
                barcode: '123456',
                name: 'Test Product'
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

        class CreateProductUsecaseMock implements CreateProductUsecaseInterface {
            execute(barcode: string, name: string): CreateProductUsecaseOutput | Error {
                return {
                    barcode: barcode,
                    name: name,
                    quantityInStock: 0
                };
            }
        }

        const createProductUsecaseMock = new CreateProductUsecaseMock();
        const createProductController = new CreateProductController(createProductUsecaseMock);

        createProductController.handle(requestMock, replyMock);

        expect(replyMock.statusCode).toBe(201);
        expect(replyMock.data).toEqual({
            barcode: '123456',
            name: 'Test Product',
            quantityInStock: 0
        });

    });


    test('should return 400 when the request is without body', async () => {

        const requestMock: any = { };   
        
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

        class CreateProductUsecaseMock implements CreateProductUsecaseInterface {
            execute(barcode: string, name: string): CreateProductUsecaseOutput | Error {
                return {
                    barcode: barcode,
                    name: name,
                    quantityInStock: 0
                };
            }
        }

        const createProductUsecaseMock = new CreateProductUsecaseMock();
        const createProductController = new CreateProductController(createProductUsecaseMock);

        createProductController.handle(requestMock, replyMock);

        expect(replyMock.statusCode).toBe(400);
        expect(replyMock.data).toEqual({
            error: 'Request body is required'
        });

    });

    test('should return 500 when CreateProductUsecase return an InfrastructureError', async () => {

        const requestMock: any = {
            body: {
                barcode: '123456',
                name: 'Test Product'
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

        class CreateProductUsecaseMock implements CreateProductUsecaseInterface {
            execute(barcode: string, name: string): CreateProductUsecaseOutput | Error {
                return new InfrastructureError('Database error');
            }
        }

        const createProductUsecaseMock = new CreateProductUsecaseMock();
        const createProductController = new CreateProductController(createProductUsecaseMock);

        createProductController.handle(requestMock, replyMock);

        expect(replyMock.statusCode).toBe(500);
        expect(replyMock.data).toEqual({
            error: 'Database error'
        });

    });

    test('should return 400 when CreateProductUsecase return an Error', async () => {

        const requestMock: any = {
            body: {
                barcode: '123456',
                name: 'Test Product'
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

        class CreateProductUsecaseMock implements CreateProductUsecaseInterface {
            execute(barcode: string, name: string): CreateProductUsecaseOutput | Error {
                return new Error('Logic business error');
            }
        }

        const createProductUsecaseMock = new CreateProductUsecaseMock();
        const createProductController = new CreateProductController(createProductUsecaseMock);

        createProductController.handle(requestMock, replyMock);

        expect(replyMock.statusCode).toBe(400);
        expect(replyMock.data).toEqual({
            error: 'Logic business error'
        });

    });    

});