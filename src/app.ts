import express from 'express';
import { errorHandler, notFoundHandler } from './middleware/errorhandler';
import { mainRouter } from './routes/main';

export const app = express();

app.disable('x-powered-by');

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use('/api', mainRouter);
app.use(express.static('public'));
app.use(notFoundHandler);
app.use(errorHandler);
