# HotelTwin — Smart Commercial Building Digital Twin

A Solis Trading Ltd Digital Twin platform for commercial property 
facilities management. Monitor HVAC, energy, air quality and equipment 
health across all building zones in real time — powered by local AI 
via Ollama. No cloud required.

## What's different from the original

- **3D model** replaced with a multi-storey commercial building 
  (Kenney, CC0)
- **AI backend** replaced — Foundry Local removed, Ollama added 
  (supports Llama3, Gemma3, Phi4-mini and any other Ollama model)
- **Zone data** updated for commercial building layout
- **Model selector** in the chat panel — switch AI models live

## Prerequisites

- Node.js 18+
- Ollama installed and running — https://ollama.com

## Quick start

```bash
# 1. Pull the AI model (first time only, ~5GB)
ollama pull llama3

# 2. Start the demo
.\start-demo.ps1
```

Open http://localhost:3000

## Switching AI models

Any model available in Ollama works. Pull it first, then select it 
in the model dropdown in the chat panel:

```bash
ollama pull gemma3
ollama pull phi4-mini
ollama pull llama3.2
```

## Credits

- Original project: leestott/DigitalTwin (MIT Licence)
- 3D model: Large Building by Kenney — poly.pizza (CC0)
- AI runtime: Ollama — ollama.com
