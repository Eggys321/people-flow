import cors from 'cors';
import 'dotenv/config';
import express from 'express';
import { paymentsRouter } from './routes/payments';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/payments', paymentsRouter);

// Routes land here as they're implemented, matching docs/api-contract.md:
// app.use('/api/employees', employeeRouter);
// app.use('/api/departments', departmentRouter);
// app.use('/api/leave-requests', leaveRequestRouter);

const PORT = process.env.PORT ?? 4000;
app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
