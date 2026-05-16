import express from 'express';

/**
 * @param {{ getTwinState: () => object | null, saveTwinState: () => boolean }} ctx
 */
export function createControlsRouter({ getTwinState, saveTwinState }) {
  const router = express.Router();

  // POST /api/controls/lights
  router.post('/lights', (req, res) => {
    const twinState = getTwinState();
    if (!twinState?.zones?.length) {
      return res.status(400).json({ error: 'No zones in twin state' });
    }

    const { zoneId, action } = req.body;
    const zone = twinState.zones.find((z) => z.id === zoneId);
    if (!zone) {
      return res.status(404).json({ error: 'Zone not found' });
    }

    if (action === 'toggle') {
      zone.lightsOn = !zone.lightsOn;
    } else if (action === 'on') {
      zone.lightsOn = true;
    } else if (action === 'off') {
      zone.lightsOn = false;
    } else {
      return res.status(400).json({ error: 'Invalid action' });
    }

    if (!zone.lightsOn) {
      zone.status = 'offline';
    } else {
      const co2 = typeof zone.co2 === 'number' ? zone.co2 : 0;
      zone.status = co2 > 1000 ? 'warning' : 'normal';
    }

    const ok = saveTwinState();
    if (!ok) {
      return res.status(500).json({ error: 'Failed to save twin state' });
    }

    res.json({ success: true, twinState });
  });

  return router;
}
