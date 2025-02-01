export const temperatureMediansNationalLast5Years =[{"month":1,"tmin":1.8,"tmax":8.2,"tmoy":5.0},{"month":2,"tmin":3.4,"tmax":12.0,"tmoy":7.9},{"month":3,"tmin":4.5,"tmax":13.8,"tmoy":9.3},{"month":4,"tmin":6.4,"tmax":16.7,"tmoy":11.6},{"month":5,"tmin":9.6,"tmax":20.0,"tmoy":14.8},{"month":6,"tmin":14.0,"tmax":25.2,"tmoy":19.6},{"month":7,"tmin":15.2,"tmax":27.0,"tmoy":20.8},{"month":8,"tmin":15.5,"tmax":26.9,"tmoy":21.1},{"month":9,"tmin":12.9,"tmax":23.4,"tmoy":18.1},{"month":10,"tmin":10.2,"tmax":18.2,"tmoy":14.0},{"month":11,"tmin":5.6,"tmax":12.4,"tmoy":9.0},{"month":12,"tmin":3.7,"tmax":10.1,"tmoy":6.8}];

export function initializeTemperatureComparisonChart(cityName1, cityName2,matchingWeatherData1, matchingWeatherData2) {
    const ctx = document.getElementById('temperaturesComparison').getContext('2d');
    const frenchMonths = ['Jan', 'Fev', 'Mar', 'Avr', 'Mai', 'Juin', 'Jui', 'Août', 'Sept', 'Oct', 'Nov', 'Dec'];
    
    // Sort data by month if it's not sorted yet
    matchingWeatherData1.sort((a, b) => a.month - b.month);
    matchingWeatherData2.sort((a, b) => a.month - b.month);
    
    const chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: frenchMonths,
        datasets: [
          {
            label: 'Moyenne (°C) 1',
            data: matchingWeatherData1.map(d => d.tmoy),
            borderColor: 'red',
            backgroundColor: 'rgba(255, 99, 71, 0.2)', // Light red
            fill: false,
            cubicInterpolationMode: 'monotone',
            borderDash: [3, 3], // line dashed
            pointRadius: 0,
          },
          {
            label: 'Températures à ' + cityName1 + ' (°C)',
            data: matchingWeatherData1.map(d => d.tmax),
            borderColor: 'red',
            backgroundColor: 'rgba(255, 99, 71, 0.2)', // Light red
            fill: '-1',
            cubicInterpolationMode: 'monotone',
            borderWidth: 2,
            pointRadius: 0,
          },
          {
            label: 'Min (°C) 1',
            data: matchingWeatherData1.map(d => d.tmin),
            borderColor: 'red',
            backgroundColor: 'rgba(255, 99, 71, 0.2)', // Light red
            fill: '-1',
            cubicInterpolationMode: 'monotone',
            borderWidth: 2,
            pointRadius: 0,
          },
          {
            label: 'Moyenne (°C) 2',
            data: matchingWeatherData2.map(d => d.tmoy),
            borderColor: 'blue',
            backgroundColor: 'rgba(173, 216, 230, 0.2)', // Light blue
            fill: false,
            cubicInterpolationMode: 'monotone',
            borderDash: [3, 3], // line dashed
            pointRadius: 0,
          },
          {
            label: 'Températures à ' + cityName2 + ' (°C)',
            data: matchingWeatherData2.map(d => d.tmax),
            borderColor: 'blue',
            backgroundColor: 'rgba(173, 216, 230, 0.2)', // Light blue
            fill: '-1',
            cubicInterpolationMode: 'monotone',
            borderWidth: 2,
            pointRadius: 0,
          },
          {
            label: 'Min (°C) 2',
            data: matchingWeatherData2.map(d => d.tmin),
            borderColor: 'blue',
            backgroundColor: 'rgba(173, 216, 230, 0.2)', // Light blue
            fill: '-1',
            cubicInterpolationMode: 'monotone',
            borderWidth: 2,
            pointRadius: 0,
          },
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            ticks: {
              color: 'black',
              maxRotation: 45,  // Prevent labels from hiding each other
              autoSkip: true,  // Skip some labels for better readability
              fontSize: 10  // Adjust font size for smaller screens
            },
            title: {
              color: 'black'
            }
          },
          y: {
            ticks: {
              color: 'black',
              fontSize: 10  // Adjust font size for smaller screens
            },
            title: {
              color: 'black'
            }
          }
        },
        plugins: {
          legend: {
            labels: {
              color: 'black',
              boxWidth: 10,  // Smaller legend box
              fontSize: 10,  // Smaller font size
              filter: function(item, chart) {
                // Only show labels for datasets with labels 'Moyenne (°C) 1' and 'Moyenne (°C) 2'
                return ['Températures à ' + cityName1 + ' (°C)', 'Températures à ' + cityName2 + ' (°C)'].includes(item.text);
              }
            }
          }
        }
      }
    });
  }

export function initializeTemperatureChart(matchingWeatherData, temperatureMediansNationalLast5Years) {
  const ctx = document.getElementById('temperatures').getContext('2d');
  const frenchMonths = ['Jan', 'Fev', 'Mar', 'Avr', 'Mai', 'Juin', 'Jui', 'Août', 'Sept', 'Oct', 'Nov', 'Dec'];
  
  // Sort your data by month if it's not sorted yet
  matchingWeatherData.sort((a, b) => a.month - b.month);
  temperatureMediansNationalLast5Years.sort((a, b) => a.month - b.month);
  
  const chart = new Chart(ctx, {
    type: 'line',
    data: {
        labels: frenchMonths,
        datasets: [
        {
            label: 'Moyenne (°C)',
            data: matchingWeatherData.map(d => d.tmoy),
            borderColor: 'brown',
            fill: false,
            cubicInterpolationMode: 'monotone',
        },
        {
            label: 'Max (°C)',
            data: matchingWeatherData.map(d => d.tmax),
            borderColor: 'orange',
            cubicInterpolationMode: 'monotone',
        },
        {
            label: 'Min (°C)',
            data: matchingWeatherData.map(d => d.tmin),
            borderColor: 'blue',
            fill: '-1',
            cubicInterpolationMode: 'monotone',
            pointRadius: 0,
        },
        {
            label: 'Moyenne nationale (°C)',
            data: temperatureMediansNationalLast5Years.map(d => d.tmoy),
            borderColor: 'red',
            borderDash: [3, 3],
            fill: false,
            cubicInterpolationMode: 'monotone',
            pointRadius: 0,
        }
        ]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false, 
        options: {
          scales: {
              x: {
                  ticks: {
                      color: 'black',
                      maxRotation: 45,  // Prevent labels from hiding each other
                      autoSkip: true,  // Skip some labels for better readability
                      fontSize: 10  // Adjust font size for smaller screens
                  },
                  title: {
                      color: 'black'
                  }
              },
              y: {
                  ticks: {
                      color: 'black',
                      fontSize: 10  // Adjust font size for smaller screens
                  },
                  title: {
                      color: 'black'
                  }
              }
          },
          plugins: {
              legend: {
                  labels: {
                      color: 'black',
                      boxWidth: 10,  // Smaller legend box
                      fontSize: 10  // Smaller font size
                  }
              }
          }
      }
    }
  });
}
