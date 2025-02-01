export function showLoader(show) {
  console.log('ShowLoader called with:', show);
  
  // Use requestAnimationFrame to ensure DOM is ready
  requestAnimationFrame(() => {
    const loader = document.getElementById('loader');
    const cityCards = document.querySelector('.city-cards');
    
    if (!loader) {
      console.warn('Loader element not found');
      return;
    }
    
    if (!cityCards) {
      console.warn('City cards container not found');
      return;
    }
    
    loader.style.display = show ? 'flex' : 'none';
    cityCards.style.display = show ? 'none' : 'block';
    
    console.log('Loader display:', loader.style.display);
    console.log('City cards display:', cityCards.style.display);
  });
} 