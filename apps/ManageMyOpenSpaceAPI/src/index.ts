import express, { Request, Response } from "express";
import helloController from "./controllers/helloController";

const app = express()

app.use("/hello", helloController);
app.use()

const port = process.env.API_PORT ?? 3000
app.listen(port, () => {
    console.log(`API started on port ${port}`);
})