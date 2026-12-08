import { CreateProductInputController } from "../../src/controllers/CreateProductInputController";
import { InfrastructureError } from "../../src/InfrastructureError";
import type {
    CreateProductInputUsecaseInterface,
    CreateProductInputUsecaseOutput
} from "../../src/usecases/CreateProductInputUsecase";

describe('CreateProductInputController tests', () => {

    function createReplyMock() {
        return {
            statusCode: 0,
            data: null as any,
            status(code: number) {
                this.statusCode = code;
                return this;
            },
            send(data: any) {
                this.data = data;
                return this;
            }
        };
    }

    test('should return 201 when product input is created successfully with dateOrder as string', async () => {
        const dateOrderString = '2026-10-01T10:00:00.000Z';
        const dateInput = new Date('2026-10-02T10:00:00.000Z');

        const requestMock: any = {
            body: {
                barcode: '123456',
                dateOrder: dateOrderString,
                quantity: 10
            }
        };

        const replyMock: any = createReplyMock();

        let receivedDateOrder: Date | null = null;

        class CreateProductInputUsecaseMock implements CreateProductInputUsecaseInterface {
            execute(barcode: string, dateOrder: Date, quantity: number): CreateProductInputUsecaseOutput | Error {
                receivedDateOrder = dateOrder;
                return {
                    barcode,
                    dateOrder,
                    dateInput,
                    quantity,
                    quantityInStock: 15
                };
            }
        }

        const usecaseMock = new CreateProductInputUsecaseMock();
        const controller = new CreateProductInputController(usecaseMock);

        await controller.handle(requestMock, replyMock);

        expect(receivedDateOrder).toBeInstanceOf(Date);
        expect(receivedDateOrder).toEqual(new Date(dateOrderString));
        expect(replyMock.statusCode).toBe(201);
        expect(replyMock.data).toEqual({
            barcode: '123456',
            dateOrder: new Date(dateOrderString),
            dateInput,
            quantity: 10,
            quantityInStock: 15
        });
    });

    test('should return 201 when product input is created successfully with dateOrder as Date', async () => {
        const dateOrder = new Date('2026-10-01T10:00:00.000Z');
        const dateInput = new Date('2026-10-02T10:00:00.000Z');

        const requestMock: any = {
            body: {
                barcode: '123456',
                dateOrder,
                quantity: 5
            }
        };

        const replyMock: any = createReplyMock();

        class CreateProductInputUsecaseMock implements CreateProductInputUsecaseInterface {
            execute(barcode: string, receivedDateOrder: Date, quantity: number): CreateProductInputUsecaseOutput | Error {
                return {
                    barcode,
                    dateOrder: receivedDateOrder,
                    dateInput,
                    quantity,
                    quantityInStock: 10
                };
            }
        }

        const usecaseMock = new CreateProductInputUsecaseMock();
        const controller = new CreateProductInputController(usecaseMock);

        await controller.handle(requestMock, replyMock);

        expect(replyMock.statusCode).toBe(201);
        expect(replyMock.data).toEqual({
            barcode: '123456',
            dateOrder,
            dateInput,
            quantity: 5,
            quantityInStock: 10
        });
    });

    test('should pass an invalid Date to usecase when dateOrder is not a Date or string', async () => {
        const requestMock: any = {
            body: {
                barcode: '123456',
                dateOrder: null,
                quantity: 10
            }
        };

        const replyMock: any = createReplyMock();

        let receivedDateOrder: Date | null = null;

        class CreateProductInputUsecaseMock implements CreateProductInputUsecaseInterface {
            execute(barcode: string, dateOrder: Date, quantity: number): CreateProductInputUsecaseOutput | Error {
                receivedDateOrder = dateOrder;
                return new Error('Order date is invalid');
            }
        }

        const usecaseMock = new CreateProductInputUsecaseMock();
        const controller = new CreateProductInputController(usecaseMock);

        await controller.handle(requestMock, replyMock);

        expect(receivedDateOrder).toBeInstanceOf(Date);
        expect(Number.isNaN((receivedDateOrder as unknown as Date).getTime())).toBe(true);
        expect(replyMock.statusCode).toBe(400);
        expect(replyMock.data).toEqual({
            error: 'Order date is invalid'
        });
    });

    test('should return 400 when the request is without body', async () => {
        const requestMock: any = {};
        const replyMock: any = createReplyMock();

        class CreateProductInputUsecaseMock implements CreateProductInputUsecaseInterface {
            execute(barcode: string, dateOrder: Date, quantity: number): CreateProductInputUsecaseOutput | Error {
                return {
                    barcode,
                    dateOrder,
                    dateInput: new Date(),
                    quantity,
                    quantityInStock: quantity
                };
            }
        }

        const usecaseMock = new CreateProductInputUsecaseMock();
        const controller = new CreateProductInputController(usecaseMock);

        await controller.handle(requestMock, replyMock);

        expect(replyMock.statusCode).toBe(400);
        expect(replyMock.data).toEqual({
            error: 'Request body is required'
        });
    });

    test('should return 500 when CreateProductInputUsecase returns an InfrastructureError', async () => {
        const requestMock: any = {
            body: {
                barcode: '123456',
                dateOrder: '2026-10-01T10:00:00.000Z',
                quantity: 10
            }
        };

        const replyMock: any = createReplyMock();

        class CreateProductInputUsecaseMock implements CreateProductInputUsecaseInterface {
            execute(barcode: string, dateOrder: Date, quantity: number): CreateProductInputUsecaseOutput | Error {
                return new InfrastructureError('Database error');
            }
        }

        const usecaseMock = new CreateProductInputUsecaseMock();
        const controller = new CreateProductInputController(usecaseMock);

        await controller.handle(requestMock, replyMock);

        expect(replyMock.statusCode).toBe(500);
        expect(replyMock.data).toEqual({
            error: 'Database error'
        });
    });

    test('should return 400 when CreateProductInputUsecase returns an Error', async () => {
        const requestMock: any = {
            body: {
                barcode: '123456',
                dateOrder: '2026-10-01T10:00:00.000Z',
                quantity: 10
            }
        };

        const replyMock: any = createReplyMock();

        class CreateProductInputUsecaseMock implements CreateProductInputUsecaseInterface {
            execute(barcode: string, dateOrder: Date, quantity: number): CreateProductInputUsecaseOutput | Error {
                return new Error('Product not found');
            }
        }

        const usecaseMock = new CreateProductInputUsecaseMock();
        const controller = new CreateProductInputController(usecaseMock);

        await controller.handle(requestMock, replyMock);

        expect(replyMock.statusCode).toBe(400);
        expect(replyMock.data).toEqual({
            error: 'Product not found'
        });
    });

});