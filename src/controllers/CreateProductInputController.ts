import type { FastifyRequest, FastifyReply } from 'fastify';
import type { CreateProductInputUsecaseInterface } from '../usecases/CreateProductInputUsecase';
import { InfrastructureError } from '../InfrastructureError';

export class CreateProductInputController {

    private createProductInputUsecase: CreateProductInputUsecaseInterface;

    constructor(usecase: CreateProductInputUsecaseInterface) {
        this.createProductInputUsecase = usecase;
    }

    public async handle(request: FastifyRequest, reply: FastifyReply): Promise<void> {
        if (request.body === undefined) {
            reply.status(400).send({ error: 'Request body is required' });
            return;
        }

        const { barcode, dateOrder, quantity } = request.body as {
            barcode: string;
            dateOrder: string | Date;
            quantity: number;
        };

        const parsedDateOrder = dateOrder instanceof Date
            ? dateOrder
            : typeof dateOrder === 'string'
                ? new Date(dateOrder)
                : new Date(NaN);

        const result = this.createProductInputUsecase.execute(barcode, parsedDateOrder, quantity);

        if (result instanceof InfrastructureError) {
            reply.status(500).send({ error: result.message });
            return;
        }

        if (result instanceof Error) {
            reply.status(400).send({ error: result.message });
            return;
        }

        reply.status(201).send(result);
    }
}
