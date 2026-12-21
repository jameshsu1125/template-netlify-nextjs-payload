import { notFound } from 'next/navigation';

// 前後台各有自己的 root layout，沒對到的網址要由這裡接住，才會顯示前台的 404 頁
const UnmatchedPage = () => notFound();

export default UnmatchedPage;
