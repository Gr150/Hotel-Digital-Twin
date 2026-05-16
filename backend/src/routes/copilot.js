import express from 'express';

const router = express.Router();

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';
const DEFAULT_MODEL = process.env.OLLAMA_MODEL || 'llama3';

function buildSystemPrompt(twinState) {
  const emptyLightsOn = (twinState.zones || [])
    .filter(z => z.lightsOn && z.occupancy === 0)
    .map(z => z.name)
    .join(', ') || 'none';

  return `You are the building operations AI for a large commercial 
property managed by Solis Trading Ltd. 

The building has 7 zones across 4 floors:
- Ground Floor Reception
- Ground Floor Retail Unit  
- Floor 1 Open Plan
- Floor 1 Board Room
- Floor 2 Directors Office
- Floor 2 IT Suite
- Floor 3 Plant Room (mechanical equipment, top floor)

You monitor temperature, CO2, energy consumption, occupancy and 
equipment health across all zones. You help facilities managers 
understand what is happening in the building and recommend actions.

Always ground your answers in the current building data provided.
Keep answers concise and practical.

Zones with lights ON but zero occupancy (energy waste): 
${emptyLightsOn}

Current building state:
${JSON.stringify(twinState, null, 2)}`;
}

// POST /api/copilot/chat
router.post('/chat', async (req, res) => {
  try {
    const { message, twinState, model } = req.body;
    const selectedModel = model || DEFAULT_MODEL;
    const systemPrompt = buildSystemPrompt(twinState || {});

    const response = await fetch(`${OLLAMA_URL}/v1/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: selectedModel,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: message },
        ],
        stream: false,
        temperature: 0.3,
        max_tokens: 400,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Ollama error: ${err}`);
    }

    const data = await response.json();
    const reply =
      data.choices?.[0]?.message?.content || 'No response from model.';

    res.json({ reply, model: selectedModel });
  } catch (error) {
    console.error('Copilot error:', error.message);

    // Fallback rule-based response if Ollama is not running
    res.json({
      reply: fallbackResponse(req.body.message, req.body.twinState || {}),
      model: 'fallback',
      warning:
        'Ollama not available — using rule-based fallback. ' + 'Run: ollama serve',
    });
  }
});

// GET /api/copilot/models
// Returns list of models currently available in Ollama
router.get('/models', async (req, res) => {
  try {
    const response = await fetch(`${OLLAMA_URL}/api/tags`);
    const data = await response.json();
    const models = data.models?.map((m) => m.name) || [];
    res.json({ models, default: DEFAULT_MODEL });
  } catch {
    res.json({
      models: ['llama3'],
      default: DEFAULT_MODEL,
      warning: 'Could not reach Ollama',
    });
  }
});

// Simple rule-based fallback (no AI needed)
function fallbackResponse(message = '', twinState = {}) {
  const msg = message.toLowerCase();
  const zones = twinState.zones || [];
  const meeting = zones.find((z) => z.id === 'floor1_boardroom');
  if (
    meeting &&
    (msg.includes('co2') || msg.includes('carbon') || msg.includes('air quality')) &&
    (msg.includes('meeting') || msg.includes('conference'))
  ) {
    return (
      `Per current building data, Floor 1 Meeting Rooms CO2 is about ${meeting.co2} ppm. ` +
      'Consider increasing ventilation if occupancy is high.'
    );
  }
  if (msg.includes('temperature'))
    return (
      'Temperature data is available per zone in the dashboard. ' +
      'Click any zone to see current vs setpoint.'
    );
  if (msg.includes('energy') || msg.includes('cost'))
    return (
      'Energy consumption and estimated daily cost are shown ' +
      'in the KPI panel at the bottom of the screen.'
    );
  if (msg.includes('fault') || msg.includes('alert'))
    return (
      'Active faults are listed in the Alerts panel. ' +
      'Check the plant room for equipment status.'
    );
  if (msg.includes('co2') || msg.includes('air'))
    return (
      'CO2 levels are monitored per zone. ' +
      'Levels above 1000ppm indicate poor ventilation.'
    );
  return (
    'I am currently running in offline mode. ' +
    'Please start Ollama and run: ollama pull llama3'
  );
}

export default router;
