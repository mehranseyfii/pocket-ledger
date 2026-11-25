import express from 'express';
import { mainRouter } from './routes/main';

export const app = express();

app.disable('x-powered-by');

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use('/api', mainRouter);
