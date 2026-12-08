export interface LeadTimeProvider {
    leadTime(): number;
}

export function averageLeadTime(productInputList: Array<LeadTimeProvider>): number {
    if (productInputList.length === 0) {
        throw new Error('A lista de entradas de produtos está vazia.');
    }

    let totalLeadTime = 0;

    productInputList.forEach((productInput) => {
        totalLeadTime += productInput.leadTime();
    });

    const average = (totalLeadTime / productInputList.length);

    return average;
}
