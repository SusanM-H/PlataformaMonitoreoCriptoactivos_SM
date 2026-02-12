/// <reference lib="webworker" />

addEventListener('message', ({ data }) => {
    const { prices } = data; // Expecting { [id: string]: number[] }

    if (!prices || Object.keys(prices).length === 0) {
        postMessage({});
        return;
    }

    const results: Record<string, { average: number; volatility: number }> = {};

    for (const [id, history] of Object.entries(prices as Record<string, number[]>)) {
        if (!history || history.length === 0) {
            results[id] = { average: 0, volatility: 0 };
            continue;
        }

        // Calculate SMA
        const sum = history.reduce((acc, curr) => acc + curr, 0);
        const average = sum / history.length;

        // Calculate Volatility
        const squaredDiffs = history.map(price => Math.pow(price - average, 2));
        const avgSquaredDiff = squaredDiffs.reduce((acc, curr) => acc + curr, 0) / history.length;
        const volatility = Math.sqrt(avgSquaredDiff);

        results[id] = { average, volatility };
    }

    postMessage(results);
});
