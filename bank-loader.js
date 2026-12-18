export const quizSettings = {
    schemaVersion: 8,
    instructions: 'Imagine a caring partner. Assume each gesture is welcome and possible. Choose what would make you feel more loved. Skip if neither option fits.',
    lengths: {
        quick: { single: 24, combined: 30 },
        extended: { single: 48, combined: 60 }
    }
};

export function unpackBank({ gestures, contexts, prompts, questions, ...metadata }) {
    const models = Object.keys(metadata.models);
    return {
        ...metadata,
        questions: questions.map(([id, context, prompt, eligibility, first, second, coverageGroup]) => ({
            id,
            context: contexts[context],
            prompt: prompts[prompt],
            ...(coverageGroup ? { coverageGroup } : {}),
            eligibility: Object.fromEntries(models.map((model, index) => [model, Boolean(eligibility & (1 << index))])),
            options: [{ id: 'a', ...gestures[first] }, { id: 'b', ...gestures[second] }]
        }))
    };
}
