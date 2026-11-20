import 'dotenv/config';
import { connectDB } from './config/database.js';
import app from './app.js';

const PORT = parseInt(process.env.PORT || '5000', 10);

async function startServer() {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`ResourceHub API server running on http://localhost:${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
