import { getPort } from './config/env.js';
import { createApp } from './app.js';

const PORT = getPort();
const app = createApp();

app.listen(PORT, () => {
  console.log(`BreatheWise AI server running on http://localhost:${PORT}`);
});
