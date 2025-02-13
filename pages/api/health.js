import { cityAPI } from '../../lib/utils/api';

export default async function handler(req, res) {
  try {
    console.log('Health check: Testing MongoDB API connection...');
    const startTime = Date.now();
    
    const data = await cityAPI.searchCities('paris');
    const fetchTime = Date.now() - startTime;
    
    res.status(200).json({
      status: 'healthy',
      mongodbApi: {
        responseTime: fetchTime,
        status: 200,
        dataReceived: !!data,
        sampleDataReceived: data.length > 0
      }
    });
  } catch (error) {
    console.error('Health check failed:', error);
    res.status(500).json({
      status: 'unhealthy',
      error: {
        message: error.message,
        cause: error.cause,
        name: error.name
      }
    });
  }
} 