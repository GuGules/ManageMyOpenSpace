import express, { Request, Response } from "express";

const app = express()

app.get("/hello-world", (req: Request, res: Response) => {
    res.send("Hello World !!");
})

const port = process.env.API_PORT ?? 3000
app.listen(port, () => {
    console.log(`API started on port ${port}`);
})