import jwt, { type JwtPayload } from "jsonwebtoken";

interface TokenPayload extends JwtPayload {
  userId: string;
  email: string;
  role: string;
}

const generateToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, process.env.JWT_SECRET as string, {
    expiresIn: "7d",
  });
};

const verifyToken = (token: string): TokenPayload => {
  console.log(process.env.JWT_SECRET);

  return jwt.verify(token, process.env.JWT_SECRET as string) as TokenPayload;
};

export { generateToken, verifyToken };
