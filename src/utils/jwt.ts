import jwt, { Secret, SignOptions } from "jsonwebtoken";


export const generateAccessToken = (payload: object) => {
  return jwt.sign(
    payload,
    process.env.JWT_ACCESS_SECRET! as Secret,
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRES as SignOptions["expiresIn"],
    }
  );
};

export const generateRefreshToken = (payload: object) => {
  return jwt.sign(
    payload,
    process.env.JWT_REFRESH_SECRET! as Secret,
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRES as SignOptions["expiresIn"],
    }
  );
};