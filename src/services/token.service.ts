import jwt from "jsonwebtoken";
import crypto from "crypto";
import { prisma } from "../config/prisma";

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET!;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!;

export class TokenService {
  static generateAccessToken(payload: object) {
    return jwt.sign(payload, ACCESS_SECRET, {
      expiresIn: "15m",
    });
  }

  static generateRefreshToken(payload: object) {
    return jwt.sign(payload, REFRESH_SECRET, {
      expiresIn: "7d",
    });
  }

  static async saveRefreshToken(
    userId: string,
    token: string
  ) {
    const expiresAt = new Date();

    expiresAt.setDate(expiresAt.getDate() + 7);

    return prisma.refreshToken.create({
      data: {
        token,
        userId,
        expiresAt,
      },
    });
  }

  static async revokeToken(token: string) {
    return prisma.refreshToken.update({
      where: { token },
      data: {
        revoked: true,
      },
    });
  }
}