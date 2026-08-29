import express from 'express'
import cors from 'cors'

const app = express();

app.use(express.json({limit: '16kb'}))
app.use(express.urlencoded({extended: true, limit: '16kb'}))
app.use(express.static("public"))
app.use(cookieParser())

app.use(cors({
    origin:process.env.CORS_ORIGIN?.split(',') || "http://localhost:5173",
    credentials: true,
    methods:["GET", "POST", "PUT","PATCH", "DELETE", "OPTIONS"],
    allowedHeaders:["Content-Type", "Authorization"]
}))

app.get('/', (req, res) => {
  res.send('Welcome to Base Camp🏕️');
});


import healthRouter from './routes/healthCheck.router.js'
import authRouter from './routes/auth.router.js'
import cookieParser from 'cookie-parser';

app.use('/api/v1/healthcheck', healthRouter)
app.use('/api/v1/auth', authRouter)



export default app