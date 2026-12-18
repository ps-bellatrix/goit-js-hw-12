// Тут пиши JavaScript свого домашнього завдання.
// Додаткові модулі створюй поруч у src/ і імпортуй їх сюди:
//   import { something } from './something.js';

import iziToast from 'izitoast';
import 'izitoast/dist/css/iziToast.min.css';

import { getImagesByQuery, PER_PAGE } from './js/pixabay-api.js';
import {
  createGallery,
  clearGallery,
  showLoader,
  hideLoader,
  showLoadMoreButton,
  hideLoadMoreButton,
} from './js/render-functions.js';

const formEl = document.querySelector('.form');
const galleryEl = document.querySelector('.gallery');
const loadMoreBtnEl = document.querySelector('.btn-load-more');

let searchQuery = '';
let page = 1;

formEl.addEventListener('submit', handleSearchSubmit);
loadMoreBtnEl.addEventListener('click', handleLoadMoreClick);

async function handleSearchSubmit(event) {
  event.preventDefault();

  const query = event.currentTarget.elements['search-text'].value.trim();

  if (!query) {
    iziToast.warning({
      message: 'Please enter a search query before submitting.',
      position: 'topRight',
    });
    return;
  }

  searchQuery = query;
  page = 1;

  clearGallery();
  hideLoadMoreButton();

  await fetchAndRenderImages({ isLoadMore: false });
}

async function handleLoadMoreClick() {
  const previousPage = page;
  page += 1;

  try {
    await fetchAndRenderImages({ isLoadMore: true });
  } catch {
    page = previousPage;
    showLoadMoreButton();
  }
}

async function fetchAndRenderImages({ isLoadMore }) {
  hideLoadMoreButton();
  showLoader();

  try {
    const data = await getImagesByQuery(searchQuery, page);

    if (!data.hits || data.hits.length === 0) {
      iziToast.error({
        message:
          'Sorry, there are no images matching your search query. Please try again!',
        position: 'topRight',
      });
      return;
    }

    createGallery(data.hits);

    if (isLoadMore) {
      scrollAfterLoadMore();
    }

    const totalLoaded = page * PER_PAGE;

    if (totalLoaded < data.totalHits) {
      showLoadMoreButton();
    } else {
      hideLoadMoreButton();
      iziToast.info({
        message: "We're sorry, but you've reached the end of search results.",
        position: 'topRight',
      });
    }
  } catch {
    iziToast.error({
      message:
        'Something went wrong while fetching images. Please try again later.',
      position: 'topRight',
    });
    if (isLoadMore) {
      throw new Error('Load more failed');
    }
  } finally {
    hideLoader();
  }
}

function scrollAfterLoadMore() {
  const firstCard = galleryEl.firstElementChild;
  if (!firstCard) return;

  const { height: cardHeight } = firstCard.getBoundingClientRect();

  window.scrollBy({
    top: cardHeight * 2,
    behavior: 'smooth',
  });
}
