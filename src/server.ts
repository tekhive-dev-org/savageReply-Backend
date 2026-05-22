import app from './app';
import dotenv from "dotenv";
dotenv.config();
import { subscriptionCron } from "./utils/background-jobs";

const PORT = process.env.PORT || 5000;

app.get('/', (_, res) => {
  res.send('Server working');
});

subscriptionCron.start();

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});