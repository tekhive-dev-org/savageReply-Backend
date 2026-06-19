import prisma  from "../database/prisma";
import { AppError } from "../utils/AppError";
const { sendEmail } = require("./email.service")
import { hashPassword, comparePassword } from "../utils/hash";
import crypto from "crypto";
import { generateAccessToken, generateRefreshToken } from "../utils/jwt";
import { TokenService } from "./token.service";
import jwt, { JwtPayload } from "jsonwebtoken";



export class AuthService {

  static async register(data: { email: string; username: string; password: string; }) {
    const existingUser = await prisma.user.findFirst({ where: { OR: [{ email: data.email }, { username: data.username } ] } });
    if (existingUser) { throw new AppError("User already exists", 409); }

    const hashedPassword = await hashPassword(data.password);

    const user = await prisma.user.create({
      data: { ...data, password: hashedPassword, plan: "FREE",
        subscription: { create: { plan: "FREE", status: "ACTIVE", startDate: new Date(), endDate: new Date("2099-12-31") } },
      },
      include: { subscription: true },
    });

    // const accessToken = generateAccessToken(payload);
    // const refreshToken = generateRefreshToken(payload);

    const payload = { id: user.id, email: user.email, role: user.role };
    const accessToken = TokenService.generateAccessToken(payload);
    const refreshToken = TokenService.generateRefreshToken(payload);

    const verificationToken = crypto.randomBytes(32).toString("hex");
    await prisma.verificationToken.create({ data: { token: verificationToken, userId: user.id, expiresAt: new Date(Date.now() + 1000 * 60 * 60)} });

    sendEmail(user.email, "Verify your email", `<p>Your verification token is <b>${verificationToken}</b></p>`)
    await TokenService.saveRefreshToken(user.id, refreshToken);

    // await prisma.user.update({ where: { id: user.id }, data: { refreshToken } });
    return { user, accessToken, refreshToken };
  }

  static async verifyEmail(token: string){
    const record = await prisma.verificationToken.findUnique({ where: { token } });

    if (!record) { throw new AppError("Invalid or expired verification token", 400) }
    if (record.expiresAt < new Date()) throw new AppError("Token expired", 400)

    await prisma.user.update({ where: { id: record.userId }, data: { isVerified: true } });
    await prisma.verificationToken.delete({ where: { token } });
  }

  static async login(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) { throw new AppError("Invalid credentials", 401); }

    if (!user.password) { throw new AppError("This account uses social login", 400) }
    if (!user.isVerified) { throw new AppError("Please verify your email first", 403) }

    const validPassword = await comparePassword(password, user.password)
    if (!validPassword) { throw new AppError("Invalid credentials", 401); }

    const payload = { id: user.id, email: user.email, role: user.role };

    // const accessToken = generateAccessToken(payload);
    // const refreshToken = generateRefreshToken(payload);
    // await prisma.user.update({ where: { id: user.id }, data: { refreshToken } });

    const accessToken = TokenService.generateAccessToken(payload);
    const refreshToken = TokenService.generateRefreshToken(payload);

    await TokenService.saveRefreshToken(user.id, refreshToken);
    return { user, accessToken, refreshToken };
  }

  static async refresh(refreshToken: string) {
    const existing = await prisma.refreshToken.findUnique({ where: { token: refreshToken } });
    if (!existing || existing.revoked) { throw new AppError("Invalid refresh token", 401); }

    // jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!);
    // const payload: any = jwt.decode(refreshToken);
    const payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as JwtPayload;
    await TokenService.revokeToken(refreshToken);

    const newPayload = { id: payload.id, role: payload.role, email: payload.email };
    const newAccessToken = TokenService.generateAccessToken(newPayload);
    const newRefreshToken = TokenService.generateRefreshToken(newPayload);

    await TokenService.saveRefreshToken(payload.id, newRefreshToken);
    return { accessToken: newAccessToken, refreshToken: newRefreshToken};
  }

  static async logout(refreshToken: string) {
    await TokenService.revokeToken(refreshToken); 
    return { message: "Logged out" };
  }


}