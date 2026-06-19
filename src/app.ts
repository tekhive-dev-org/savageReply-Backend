import express from 'express';
import cors from 'cors';
import helmet from "helmet";
import morgan from "morgan";
import { errorMiddleware } from "./middleware/error.middleware";
import authRoutes from "./routes/auth.routes";
import chatRoutes from "./routes/chat.routes";
import conversationRoutes from "./routes/conversation.routes";
import subscriptionRoutes from './routes/subscription.routes';
import cookieParser from "cookie-parser";



const app = express();

app.use(cors({
    // origin: FRONTEND_URL,
    credentials: true}));
app.use(express.json());
app.use(cookieParser());
app.use(helmet());
app.use(morgan("dev"));

app.use("/api/auth", authRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/conversations", conversationRoutes);
app.use("/api/subscription", subscriptionRoutes);
app.use(errorMiddleware);

export default app;