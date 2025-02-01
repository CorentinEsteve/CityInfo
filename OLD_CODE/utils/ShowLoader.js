export function showLoader(show) {
    document.getElementById('loader').style.display = show ? 'flex' : 'none';
    document.querySelector('.city-cards').style.display = show ? 'none' : 'block';
}