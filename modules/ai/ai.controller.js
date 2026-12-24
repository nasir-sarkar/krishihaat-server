import { askAssistant } from './ai.service.js';

export const chatWithAssistant = async (req, res) => {
    const result = await askAssistant(req.body || {});
    res.send(result);
}
