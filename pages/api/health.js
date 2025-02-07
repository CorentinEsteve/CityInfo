export default async function handler(req, res) {
  try {
    console.log('Health check: Testing MongoDB API connection...');
    const startTime = Date.now();
    
    const response = await fetch(
      'https://eu-west-2.aws.data.mongodb-api.com/app/villedefranceapp-uiuvw/endpoint/fetchCitiesByPopulationV4?searchTerm=paris',
      {
        headers: {
          'Accept': 'application/json',
        }
      }
    );

    const fetchTime = Date.now() - startTime;
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    res.status(200).json({
      status: 'healthy',
      mongodbApi: {
        responseTime: fetchTime,
        status: response.status,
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