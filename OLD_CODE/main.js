import { displayCities } from './views/DisplayCities';
import { displaySingleCity } from './views/DisplaySingleCity';
import { navigateTo } from './utils/NavigateTo';
import { displayRandomCity } from './views/DisplayRandomCity';
import { comparisonPopup } from './components/ComparisonPopup';
import { compareCities } from './components/CompareCities';
import { updateMetaData } from './utils/UpdateMetaData';

document.addEventListener('DOMContentLoaded', async () => {
  await initializePage();
  setupEventListeners();
  setupBurgerMenu();
});

async function initializePage() {
  const path = window.location.pathname;
  await navigateBasedOnURL(path);
}

// This function decides what content to display based on the URL path.
async function navigateBasedOnURL(path) {
  // Extracts city name or comparison from the path.
  const cityName = path.includes('/city/') ? decodeURIComponent(path.split('/city/')[1].split('-vs-')[0]) : null;
  const comparisonCityName = path.includes('-vs-') ? decodeURIComponent(path.split('/city/')[1].split('-vs-')[1]) : null;

  if (cityName && cityName !== 'undefined') {
      if (comparisonCityName && comparisonCityName !== 'undefined') {
          // Display comparison view
          compareCities(cityName, comparisonCityName);
      } else {
          // Display single city view
          updateMetaData(cityName);
          await displaySingleCity(cityName);
      }
  } else {
      // Display featured cities by default
      await displayCities('');
  }
}

function setupEventListeners() {

  const searchBar = document.getElementById('searchBar');
  searchBar.addEventListener('input', handleSearchInput);

  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', handleNavigationItemClick);
  });

  document.body.addEventListener('click', handleBodyClick);
  document.getElementById('randomCity').addEventListener('click', handleRandomCityClick);
  document.getElementById('comparison-btn').addEventListener('click', comparisonPopup);
  window.addEventListener('popstate', () => navigateTo(window.location.pathname));
}

function handleSearchInput(e) {
  const searchTerm = e.target.value.trim();
  displayCities(searchTerm);
}

function handleNavigationItemClick(e) {
  e.preventDefault();
  document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
  this.classList.add('active');
  const newPath = this.getAttribute('data-path');
  navigateTo(newPath);
}

function handleBodyClick(e) {
  if (e.target.classList.contains('tab')) {
    handleTabClick(e.target);
  } else if (e.target.id === 'close-popup') {
    closePopup();
  }
}

function handleTabClick(tab) {
  const container = tab.closest('.city-info-container');
  if (!container) return;

  const tabs = container.querySelectorAll('.tab');
  const tabContents = container.querySelectorAll('.tab-content');

  tabs.forEach(t => t.classList.remove('active'));
  tab.classList.add('active');

  tabContents.forEach(content => content.classList.add('hidden'));
  const target = container.querySelector(tab.getAttribute('data-tab-target'));
  if (target) target.classList.remove('hidden');
}

function closePopup() {
  const popup = document.getElementById('popup');
  const overlay = document.getElementById('popup-overlay');
  if (popup) document.body.removeChild(popup);
  if (overlay) document.body.removeChild(overlay);
}

function handleRandomCityClick(event) {
  event.preventDefault();
  displayRandomCity();
}

function setupBurgerMenu() {
  const burger = document.getElementById('burger');
  const navigation = document.querySelector('.navigation');
  const navLinks = document.querySelectorAll('.navigation a');

  const toggleNavigation = () => navigation.style.display = navigation.style.display === 'flex' ? 'none' : 'flex';
  const closeNavigation = () => navigation.style.display = 'none';

  const applyMobileNavigation = () => {
    const screenWidth = window.innerWidth;
    const isLandscape = window.orientation === 90 || window.orientation === -90 || window.matchMedia("(orientation: landscape)").matches;

    if (screenWidth <= 767 && (isLandscape || screenWidth <= 767)) {
      burger.addEventListener('click', toggleNavigation);
      navLinks.forEach(link => link.addEventListener('click', closeNavigation));
    } else {
      burger.removeEventListener('click', toggleNavigation);
      navLinks.forEach(link => link.removeEventListener('click', closeNavigation));
    }
  };

  applyMobileNavigation();
  window.addEventListener('resize', applyMobileNavigation);
  window.addEventListener('orientationchange', applyMobileNavigation);
}