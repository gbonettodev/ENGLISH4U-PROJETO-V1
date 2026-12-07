const demoPrefix = /^Simulado English4U:\s*/i;
export function displayVestibularName(name = '') {
    return String(name).replace(demoPrefix, '');
}
function vestibularKey(label) {
    return label.toLocaleLowerCase('pt-BR');
}
export function getVestibularFilterOptions(options) {
    const unique = new Map();
    for (const option of options) {
        const label = displayVestibularName(option.nome || '').trim();
        const key = vestibularKey(label);
        if (!key || key === 'autoral / simulado english4u')
            continue;
        if (!unique.has(key) || demoPrefix.test(option.nome || ''))
            unique.set(key, { label, value: option.nome });
    }
    return [...unique.values()].sort((left, right) => left.label.localeCompare(right.label, 'pt-BR'));
}
export function getVestibularFormOptions(options, originalId) {
    const unique = new Map();
    for (const option of options) {
        const label = displayVestibularName(option.nome).trim();
        if (!label)
            continue;
        const key = vestibularKey(label);
        const value = String(option.idv);
        const isDemo = demoPrefix.test(option.nome);
        const current = unique.get(key);
        // Preserve the original catalog ID when editing an existing question.
        if (!current || value === originalId || (current.value !== originalId && current.isDemo && !isDemo)) {
            unique.set(key, { label, value, isDemo });
        }
    }
    return [...unique.values()].map(({ label, value }) => ({ label, value }));
}
export function isDemonstrationQuestion(question) {
    return demoPrefix.test(question.vestibular || '') && !question.fonte_url;
}
