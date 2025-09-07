import fastify from "fastify";
import cookie from "@fastify/cookie";

import { registerUsers } from "./routes/usuarios";
import { registerMeals } from "./routes/refeicoes";

export const app = fastify()
app.register(cookie)

app.register(registerUsers, {
    prefix: 'usuarios'
})

app.register(registerMeals, {
    prefix: 'refeicoes'
})