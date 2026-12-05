import app from './app';
import { env } from './config/env';

app.listen(env.port, () => {
  console.log(`🚀 Kodexi Server đang chạy tại http://localhost:${env.port}`);
  console.log(`📚 Swagger API Docs: http://localhost:${env.port}/api/docs`);
});
