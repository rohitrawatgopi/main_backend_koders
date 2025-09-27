import { type Request, type Response, Router } from "express";

const hellorouter = Router();

hellorouter.get("/", (req: Request, res: Response) => {
  res.json({ message: "Hello World from EventEase API!" });
});

export default hellorouter;
