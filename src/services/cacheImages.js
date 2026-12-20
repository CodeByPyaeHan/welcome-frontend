// cacheImages.js
const listeners = [];

export function subscribeToCache(fn) {
  listeners.push(fn);
}

function notifyCacheUpdate() {
  listeners.forEach((fn) => fn());
}

import { images } from "./imagesList";
const CACHE_NAME = "home-images-cache-v2";

export async function cacheImages(images) {
  const cache = await caches.open(CACHE_NAME);
  const imageUrls = Object.values(images);

  await cache.addAll(imageUrls);
}
export async function cacheImageList(imageList = []) {
  if (!imageList.length) return;

  const cache = await caches.open(CACHE_NAME);
  await cache.addAll(imageList);
}

export async function getCachedImage(url) {
  const cache = await caches.open(CACHE_NAME);
  const response = await cache.match(url);
  if (!response) return null;

  const blob = await response.blob();
  return URL.createObjectURL(blob);
}
// export async function getCachedImage(url) {
//   const cache = await caches.open(CACHE_NAME);
//   return await cache.match(url);
// }

export async function getImageByName(name) {
  const url = images[name];
  if (!url) return null;

  const cache = await caches.open(CACHE_NAME);
  const response = await cache.match(url);

  if (!response) return null;

  const blob = await response.blob();
  const objectURL = URL.createObjectURL(blob);

  // notify React that a new image is available
  notifyCacheUpdate();

  return objectURL;
}

export function startIntroImageCache() {
  const urls = Object.values(images);
  cacheImagesProgressive(urls);
}

function yieldToBrowser() {
  return new Promise((res) => setTimeout(res, 0));
}

export async function cacheImagesProgressive(urls = []) {
  const cache = await caches.open(CACHE_NAME);

  await asyncPool(4, urls, async (url) => {
    try {
      const exists = await cache.match(url);
      if (exists) return;

      const response = await fetch(url, {
        priority: "low",
        cache: "force-cache", // ⚡ faster
      });

      if (response.ok) {
        await cache.put(url, response.clone());
      }
    } catch (err) {
      console.warn("Cache failed:", url);
    }
  });
}

async function asyncPool(poolLimit, array, iteratorFn) {
  const ret = [];
  const executing = [];

  for (const item of array) {
    const p = Promise.resolve().then(() => iteratorFn(item));
    ret.push(p);

    if (poolLimit <= array.length) {
      const e = p.then(() => executing.splice(executing.indexOf(e), 1));
      executing.push(e);
      if (executing.length >= poolLimit) {
        await Promise.race(executing);
      }
    }
  }

  return Promise.all(ret);
}
