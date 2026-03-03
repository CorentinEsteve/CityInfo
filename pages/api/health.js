import { getCitiesByPopulation } from '../../lib/server/citiesRepository';

export default async function handler(req, res) {
  try {
    const startTime = Date.now();
    const data = await getCitiesByPopulation('paris', 1);
    const fetchTime = Date.now() - startTime;

    res.status(200).json({
      status: 'healthy',
      mongodb: {
        responseTime: fetchTime,
        status: 200,
        dataReceived: !!data,
        sampleDataReceived: data.length > 0,
      },
    });
  } catch (error) {
    console.error('Health check failed:', error);
    res.status(500).json({
      status: 'unhealthy',
      error: {
        message: error.message,
        cause: error.cause,
        name: error.name,
      },
    });
  }
}
