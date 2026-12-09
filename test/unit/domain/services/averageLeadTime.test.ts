import { averageLeadTime, type LeadTimeProvider } from '../../../../src/domain/services/averageLeadTime';

describe('averageLeadTime', () => {
    test('Deve retornar a média do tempo de lead', () => {
        const inputs: LeadTimeProvider[] = [
            { leadTime: () => 2 },
            { leadTime: () => 5 },
            { leadTime: () => 1 },
        ];

        expect(averageLeadTime(inputs)).toBeCloseTo(2.66666);
    });

    test('Deve retornar o tempo de lead quando há apenas uma entrada', () => {
        const inputs: LeadTimeProvider[] = [
            { leadTime: () => 5 },
        ];

        expect(averageLeadTime(inputs)).toBe(5);
    });

    test('Deve retornar zero quando todas as entradas têm tempo de lead zero', () => {
        const inputs: LeadTimeProvider[] = [
            { leadTime: () => 0 },
            { leadTime: () => 0 },
        ];

        expect(averageLeadTime(inputs)).toBe(0);
    });

    test('Deve lançar um erro quando a lista de entrada estiver vazia', () => {
        expect(() => averageLeadTime([])).toThrow(
            'A lista de entradas de produtos está vazia.',
        );
    });
});
