import 'dotenv/config';
import express from 'express';
import { assetsRouter } from './routes/assets';
import { sitesRouter } from './routes/sites';
import { excelRouter } from './routes/excel';
import { photoRouter } from './routes/photo';
import { errorHandler } from './middleware/errorHandler';

const app = express();
app.use(express.json({ limit: '15mb' }));

app.use('/api/assets', assetsRouter);
app.use('/api/sites', sitesRouter);
app.use('/api/excel', excelRouter);
app.use('/api/photo', photoRouter);

app.use(errorHandler);

const PORT = Number(process.env.PORT) || 4000;
app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
