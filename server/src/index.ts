import './config/env.js';
import { createApp } from './app.js';

const PORT = Number(process.env.PORT) || 5000;
const app = createApp();

app.listen(PORT, () => {
  console.log(`BreatheWise AI server running on http://localhost:${PORT}`);
});
