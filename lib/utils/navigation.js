"use client";

import { displayCities } from '../views/DisplayCities';
import { displaySingleCity } from '../views/DisplaySingleCity';
import { displayRandomCity } from '../views/DisplayRandomCity';
import { updateMetaData } from './UpdateMetaData';
import { navigateTo } from './NavigateTo';
import { comparisonPopup } from '../components/ComparisonPopup';

export async function navigateBasedOnURL(path) {
  console.log('Navigating based on URL:', path);
  const cityName = path.includes('/city/')
    ? decodeURIComponent(path.split('/city/')[1].split('-vs-')[0])
    : null;
  const comparisonCityName = path.includes('-vs-')
    ? decodeURIComponent(path.split('/city/')[1].split('-vs-')[1])
    : null;

  if (cityName && cityName !== 'undefined') {
    if (comparisonCityName && comparisonCityName !== 'undefined') {
      // Handle city comparison
      console.log('Comparing cities:', cityName, comparisonCityName);
      updateMetaData(`${cityName} vs ${comparisonCityName}`);
      await displaySingleCity(cityName);
      await compareCities(cityName, comparisonCityName);
    } else {
      updateMetaData(cityName);
      await displaySingleCity(cityName);
      // Show comparison button on single city view
      const comparisonBtn = document.getElementById('comparison-btn');
      if (comparisonBtn) comparisonBtn.style.display = 'block';
    }
  } else {
    await displayCities('');
  }
}

export function setupEventListeners() {
  const searchBar = document.getElementById('searchBar');
  if (searchBar) {
    searchBar.value = ''; // Clear search bar on setup
    searchBar.addEventListener('input', handleSearchInput);
  }

  document.querySelectorAll('.nav-item').forEach((item) => {
    item.addEventListener('click', handleNavigationItemClick);
  });

  document.body.addEventListener('click', handleBodyClick);

  const randomCityEl = document.getElementById('randomCity');
  if (randomCityEl) randomCityEl.addEventListener('click', handleRandomCityClick);

  const comparisonBtn = document.getElementById('comparison-btn');
  if (comparisonBtn) {
    comparisonBtn.addEventListener('click', handleComparisonClick);
    // Make sure the button is visible on city pages
    if (window.location.pathname.includes('/city/')) {
      comparisonBtn.style.display = 'block';
    }
  }

  window.addEventListener('popstate', () => navigateTo(window.location.pathname));
}

function handleSearchInput(e) {
  const searchTerm = e.target.value.trim();
  // Hide popular cities when searching
  const popularCities = document.querySelector('.popular-cities');
  if (popularCities) {
    popularCities.style.display = searchTerm ? 'none' : 'flex';
  }
  displayCities(searchTerm);
}

function handleNavigationItemClick(e) {
  e.preventDefault();
  document.querySelectorAll('.nav-item').forEach((i) => i.classList.remove('active'));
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

  tabs.forEach((t) => t.classList.remove('active'));
  tab.classList.add('active');

  tabContents.forEach((content) => content.classList.add('hidden'));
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

function handleComparisonClick() {
  console.log('Comparison clicked');
  comparisonPopup();
}

export function setupBurgerMenu() {
  const burger = document.getElementById('burger');
  const navigation = document.querySelector('.navigation');
  
  // Guard clause - return early if elements don't exist
  if (!burger || !navigation) return;
  
  const navLinks = document.querySelectorAll('.navigation a');

  const toggleNavigation = () =>
    navigation.style.display = navigation.style.display === 'flex' ? 'none' : 'flex';
  const closeNavigation = () => (navigation.style.display = 'none');

  const applyMobileNavigation = () => {
    const screenWidth = window.innerWidth;
    const isLandscape =
      window.orientation === 90 ||
      window.orientation === -90 ||
      window.matchMedia('(orientation: landscape)').matches;

    if (screenWidth <= 767 && (isLandscape || screenWidth <= 767)) {
      burger.addEventListener('click', toggleNavigation);
      navLinks.forEach((link) => link.addEventListener('click', closeNavigation));
    } else {
      burger.removeEventListener('click', toggleNavigation);
      navLinks.forEach((link) => link.removeEventListener('click', closeNavigation));
    }
  };

  applyMobileNavigation();
  window.addEventListener('resize', applyMobileNavigation);
  window.addEventListener('orientationchange', applyMobileNavigation);
} 