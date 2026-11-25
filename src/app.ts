import express from 'express';
import { mainRouter } from './routes/main';

export const app = express();

app.disable('x-powered-by');

app.use(express.json());
app.use(express.urlencoded)
app.use('/api', mainRouter);
