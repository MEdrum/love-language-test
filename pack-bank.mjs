import { readFileSync, writeFileSync } from 'node:fs';

const { questions, ...metadata } = JSON.parse(readFileSync(new URL('./questions.json', import.meta.url)));
const contexts = [];
const prompts = [];
const gestures = [];
const gestureIndexes = new Map();
const models = Object.keys(metadata.models);

function textIndex(values, value) {
    const index = values.indexOf(value);
    return index === -1 ? values.push(value) - 1 : index;
}

function gestureIndex({ id, ...gesture }) {
    const previous = gestureIndexes.get(gesture.gestureId);
    if (previous !== undefined) return previous;
    const index = gestures.push(gesture) - 1;
    gestureIndexes.set(gesture.gestureId, index);
    return index;
}

const packed = questions.map(question => {
    const mask = models.reduce((result, model, index) => result | (Number(question.eligibility[model]) << index), 0);
    const row = [question.id, textIndex(contexts, question.context), textIndex(prompts, question.prompt), mask,
        ...question.options.map(gestureIndex)];
    if (question.coverageGroup) row.push(question.coverageGroup);
    return row;
});

writeFileSync(new URL('./questions.compact.json', import.meta.url), JSON.stringify({
    ...metadata, contexts, prompts, gestures, questions: packed
}) + '\n');
