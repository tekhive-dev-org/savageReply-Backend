import { Request, Response } from "express";
import { AuthService } from "../services/auth.service";
import { AuthRequest } from "../middleware/auth.middleware";

export class AuthController {
  static async register(req: Request, res: Response) {
    const result = await AuthService.register(req.body);

    res.cookie("refreshToken", result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(201).json({ user: result.user, accessToken: result.accessToken });
  }

  static async login(req: Request, res: Response) {
    const result = await AuthService.login(
      req.body.email,
      req.body.password
    );

    res.cookie("refreshToken", result.refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      // secure: process.env.NODE_ENV === "production",
      // sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({ user: result.user, accessToken: result.accessToken });
  }

  static async verifyEmail(req: Request, res: Response) {
    const { token } = req.body;
    await AuthService.verifyEmail(token);
    res.status(200).json({ message: "Email verified successfully" });
  }

  static async refresh(req: Request, res: Response) {
    try {
      // const { refreshToken } = req.body;
      const refreshToken = req.cookies.refreshToken;
      if (!refreshToken) { return res.status(400).json({ message: "Refresh token required" }); }

      const tokens = await AuthService.refresh(refreshToken);
      res.cookie("refreshToken", tokens.refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", maxAge: 7 * 24 * 60 * 60 * 1000 });
      res.status(200).json(tokens.accessToken);
    } 
    catch (error: any) { res.status(401).json({ message: error.message}); }
  }

  static async logout(req: AuthRequest, res: Response) {
    try {
      // const { refreshToken } = req.body;
      const refreshToken = req.cookies.refreshToken;
      if (!refreshToken) { return res.status(400).json({ message: "Refresh token required" }); }

      await AuthService.logout(refreshToken);
      res.clearCookie("refreshToken");
      res.status(200).json({ message: "Logged out" });
    } 
    catch (error: any) { res.status(401).json({ message: error.message });
    }
  }
}