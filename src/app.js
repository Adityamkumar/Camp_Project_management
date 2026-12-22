import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'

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
import projectRouter from './routes/project.router.js'
import taskRouter from './routes/task.router.js'
import noteRouter from './routes/note.router.js'

app.use('/api/v1/healthcheck', healthRouter)
app.use('/api/v1/auth', authRouter)
app.use('/api/v1/projects', projectRouter)
app.use('/api/v1/tasks', taskRouter)
app.use('/api/v1/notes', noteRouter)

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({
    status: 404,
    success: false,
    message: `Route ${req.originalUrl} not found`,
    errors: [],
    data: null,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "Internal Server Error";
  let errors = err.errors || [];

  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource id";
  } else if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Validation failed";
    errors = Object.values(err.errors).map((error) => ({
      [error.path]: error.message,
    }));
  } else if (err.code === 11000) {
    statusCode = 409;
    message = "Duplicate field value";
  } else if (err.name === "MulterError") {
    statusCode = 400;
  }

  const response = {
    status: statusCode,
    success: false,
    message,
    errors,
    data: null,
  };

  if (process.env.NODE_ENV !== "production") {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
});

export default app