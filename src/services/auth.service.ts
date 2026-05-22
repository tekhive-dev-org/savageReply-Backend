import prisma  from "../database/prisma";
import { AppError } from "../utils/AppError";
import { hashPassword, comparePassword } from "../utils/hash";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../utils/jwt";
import { TokenService } from "./token.service";
import jwt from "jsonwebtoken";



export class AuthService {
  static async register(data: {
    email: string;
    username: string;
    password: string;
  }) {
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: data.email },
          { username: data.username },
        ],
      },
    });

    if (existingUser) {
      throw new AppError("User already exists", 409);
    }

    const hashedPassword = await hashPassword(data.password);

    const user = await prisma.user.create({
      data: {
        ...data,
        password: hashedPassword,
        plan: "FREE",

        subscription: { create: {
            plan: "FREE",
            status: "ACTIVE",
            startDate: new Date(),
            endDate: new Date("2099-12-31"),
          },
        },
      },
      include: { subscription: true },
    });

    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
    };

    // const accessToken = generateAccessToken(payload);
    // const refreshToken = generateRefreshToken(payload);

    const accessToken =
      TokenService.generateAccessToken(payload);

    const refreshToken =
      TokenService.generateRefreshToken(payload);

    await TokenService.saveRefreshToken(
      user.id,
      refreshToken
    );

    // await prisma.user.update({
    //   where: { id: user.id },
    //   data: { refreshToken },
    // });

    return {
      user,
      accessToken,
      refreshToken,
    };
  }

  static async login(email: string, password: string) {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new AppError("Invalid credentials", 401);
    }

    const validPassword = await comparePassword(
      password,
      user.password
    );

    if (!validPassword) {
      throw new AppError("Invalid credentials", 401);
    }

    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
    };

    // const accessToken = generateAccessToken(payload);
    // const refreshToken = generateRefreshToken(payload);

    // await prisma.user.update({
    //   where: { id: user.id },
    //   data: { refreshToken },
    // });

    const accessToken =
      TokenService.generateAccessToken(payload);

    const refreshToken =
      TokenService.generateRefreshToken(payload);

    await TokenService.saveRefreshToken(
      user.id,
      refreshToken
    );


    return {
      user,
      accessToken,
      refreshToken,
    };
  }

static async refresh(refreshToken: string) {
    const existing = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
    });

    if (!existing || existing.revoked) {
      throw new AppError("Invalid refresh token", 401);
    }

    jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET!
    );

    const payload: any = jwt.decode(refreshToken);

    await TokenService.revokeToken(refreshToken);

    const newPayload = {
      id: payload.id,
      role: payload.role,
      email: payload.email,
    };

    const newAccessToken =
      TokenService.generateAccessToken(newPayload);

    const newRefreshToken =
      TokenService.generateRefreshToken(newPayload);

    await TokenService.saveRefreshToken(
      payload.id,
      newRefreshToken
    );

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  }

  static async logout(refreshToken: string) {
    await TokenService.revokeToken(refreshToken);

    return {
      message: "Logged out",
    };
  }


}